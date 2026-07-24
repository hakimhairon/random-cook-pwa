import type { Clock, RandomSource, IdGenerator } from '@domain/shared/ports';
import { toLocalDateKey, toIsoWeekKey } from '@domain/shared/utils';

/** RandomSource returning a fixed sequence (looping). */
export class SequenceRandom implements RandomSource {
  private index = 0;
  constructor(private readonly values: number[]) {}
  nextFloat(): number {
    const v = this.values[this.index % this.values.length]!;
    this.index += 1;
    return v;
  }
}

/** Deterministic PRNG (mulberry32) for large randomized draws. */
export class SeededRandom implements RandomSource {
  private state: number;
  constructor(seed: number) {
    this.state = seed >>> 0;
  }
  nextFloat(): number {
    this.state |= 0;
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

/** Clock fixed to a specific instant (local time based on host TZ). */
export class FakeClock implements Clock {
  private current: Date;
  constructor(iso: string) {
    this.current = new Date(iso);
  }
  set(iso: string): void {
    this.current = new Date(iso);
  }
  now(): Date {
    return new Date(this.current);
  }
  nowIso(): string {
    return this.current.toISOString();
  }
  localDate(): string {
    return toLocalDateKey(this.current);
  }
  localIsoWeek(): string {
    return toIsoWeekKey(this.current);
  }
}

/** Sequential id generator for stable test snapshots. */
export class SequentialIds implements IdGenerator {
  private n = 0;
  constructor(private readonly prefix = 'id') {}
  create(): string {
    this.n += 1;
    return `${this.prefix}-${this.n}`;
  }
}
