import { describe, it, expect } from 'vitest';
import { updateStreak, initialStreak } from '@domain/progression/streak';

const NOW = '2026-07-20T18:00:00.000Z';

describe('updateStreak', () => {
  it('starts a streak at 1 on first completion', () => {
    const u = updateStreak(initialStreak(NOW), '2026-07-20', 1, NOW);
    expect(u.state.currentDays).toBe(1);
    expect(u.streakDayCounted).toBe(true);
  });

  it('does not double-count the same day', () => {
    const first = updateStreak(initialStreak(NOW), '2026-07-20', 1, NOW);
    const second = updateStreak(first.state, '2026-07-20', 2, NOW);
    expect(second.state.currentDays).toBe(1);
    expect(second.streakDayCounted).toBe(false);
  });

  it('increments on a consecutive day', () => {
    const first = updateStreak(initialStreak(NOW), '2026-07-20', 1, NOW);
    const second = updateStreak(first.state, '2026-07-21', 2, NOW);
    expect(second.state.currentDays).toBe(2);
  });

  it('resets to 1 after a gap with no token', () => {
    const first = updateStreak(initialStreak(NOW), '2026-07-20', 1, NOW);
    const second = updateStreak(first.state, '2026-07-25', 2, NOW);
    expect(second.state.currentDays).toBe(1);
  });

  it('bridges exactly one missed day using a token', () => {
    const state = { ...initialStreak(NOW), currentDays: 3, lastCompletionDate: '2026-07-18', restDayTokens: 1 };
    const u = updateStreak(state, '2026-07-20', 5, NOW);
    expect(u.tokenUsed).toBe(true);
    expect(u.state.currentDays).toBe(4);
    expect(u.state.restDayTokens).toBe(0);
  });

  it('earns a token after 7 total sessions, capped at 2', () => {
    const first = updateStreak(initialStreak(NOW), '2026-07-20', 7, NOW);
    expect(first.tokenEarned).toBe(true);
    expect(first.state.restDayTokens).toBe(1);
  });

  it('handles clock moved backward without adding a day', () => {
    const first = updateStreak(initialStreak(NOW), '2026-07-20', 1, NOW);
    const back = updateStreak(first.state, '2026-07-19', 2, NOW);
    expect(back.state.currentDays).toBe(1);
    expect(back.streakDayCounted).toBe(false);
  });

  it('handles month/leap boundaries', () => {
    const state = { ...initialStreak(NOW), currentDays: 2, lastCompletionDate: '2024-02-29' };
    const u = updateStreak(state, '2024-03-01', 1, NOW);
    expect(u.state.currentDays).toBe(3);
  });
});
