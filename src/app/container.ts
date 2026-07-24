import type { Clock, RandomSource, IdGenerator } from '@domain/shared/ports';
import { getRepositories, type Repositories } from '@data/repositories';
import { systemClock, cryptoRandom, cryptoIds } from '@services/platform';

export interface AppContext {
  repos: Repositories;
  clock: Clock;
  random: RandomSource;
  ids: IdGenerator;
}

let ctx: AppContext | undefined;

export function getAppContext(): AppContext {
  if (!ctx) {
    ctx = {
      repos: getRepositories(),
      clock: systemClock,
      random: cryptoRandom,
      ids: cryptoIds,
    };
  }
  return ctx;
}

/** Test helper: build a context from explicit dependencies. */
export function makeAppContext(deps: AppContext): AppContext {
  return deps;
}
