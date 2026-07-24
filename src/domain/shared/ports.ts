import type { ISODateTime, LocalDateKey, ISOWeekKey } from './types';

/** Injected time source. Domain logic never reads the system clock directly. */
export interface Clock {
  now(): Date;
  nowIso(): ISODateTime;
  localDate(): LocalDateKey;
  localIsoWeek(): ISOWeekKey;
}

/** Injected randomness. crypto in production, seeded sequence in tests. */
export interface RandomSource {
  /** Returns 0 <= n < 1. */
  nextFloat(): number;
}

/** Injected id generator. crypto.randomUUID in production. */
export interface IdGenerator {
  create(): string;
}
