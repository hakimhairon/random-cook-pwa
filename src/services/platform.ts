import type { Clock, RandomSource, IdGenerator } from '@domain/shared/ports';
import { toLocalDateKey, toIsoWeekKey } from '@domain/shared/utils';

export const systemClock: Clock = {
  now: () => new Date(),
  nowIso: () => new Date().toISOString(),
  localDate: () => toLocalDateKey(new Date()),
  localIsoWeek: () => toIsoWeekKey(new Date()),
};

/** Cryptographic random in the browser, with a Math.random fallback. */
export const cryptoRandom: RandomSource = {
  nextFloat(): number {
    const cryptoObj = globalThis.crypto;
    if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      cryptoObj.getRandomValues(buf);
      return buf[0]! / 4294967296;
    }
    return Math.random();
  },
};

export const cryptoIds: IdGenerator = {
  create(): string {
    const cryptoObj = globalThis.crypto;
    if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
      return cryptoObj.randomUUID();
    }
    // Fallback UUID v4-ish.
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  },
};
