import { createTestDb } from '@data/db/database';
import { createRepositories } from '@data/repositories';
import type { AppContext } from '@app/container';
import { FakeClock, SeededRandom, SequentialIds } from './doubles';

let dbCounter = 0;

export interface TestHarness {
  ctx: AppContext;
  clock: FakeClock;
  close: () => Promise<void>;
}

export function makeTestHarness(iso = '2026-07-20T18:00:00.000Z', seed = 42): TestHarness {
  dbCounter += 1;
  const db = createTestDb(`test-db-${dbCounter}-${Date.now()}`);
  const clock = new FakeClock(iso);
  const ctx: AppContext = {
    repos: createRepositories(db),
    clock,
    random: new SeededRandom(seed),
    ids: new SequentialIds(`t${dbCounter}`),
  };
  return {
    ctx,
    clock,
    close: async () => {
      db.close();
      await db.delete();
    },
  };
}
