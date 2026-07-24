import { describe, it, expect } from 'vitest';
import { levelFromXp, cumulativeXpForLevel } from '@domain/progression/xp-table';
import {
  evaluateAchievements,
  newlyEarnedAchievements,
  type AchievementStats,
} from '@domain/progression/achievements.eval';

describe('level table', () => {
  it('level 1 at 0 XP', () => {
    expect(levelFromXp(0).level).toBe(1);
  });

  it('threshold boundaries: -1 / exact / +1 around level 2 (100 XP)', () => {
    expect(levelFromXp(99).level).toBe(1);
    expect(levelFromXp(100).level).toBe(2);
    expect(levelFromXp(101).level).toBe(2);
  });

  it('level 20 at 10450 XP', () => {
    expect(levelFromXp(10450).level).toBe(20);
    expect(levelFromXp(10449).level).toBe(19);
  });

  it('applies the formula beyond level 20', () => {
    // level 21 delta = round50(1000 + 1*100) = 1100 -> cumulative 11550
    expect(cumulativeXpForLevel(21)).toBe(11550);
    expect(levelFromXp(11550).level).toBe(21);
    expect(levelFromXp(11549).level).toBe(20);
  });

  it('exposes accessible current/max values', () => {
    const info = levelFromXp(150);
    expect(info.level).toBe(2);
    expect(info.xpIntoLevel).toBe(50);
    expect(info.xpForLevel).toBe(150); // 250 - 100
  });
});

const baseStats: AchievementStats = {
  completedDraws: 0,
  completedSessions: 0,
  activeDishCount: 0,
  uniqueDishesCompleted: 0,
  currentStreakDays: 0,
  distinctCuisinesCompleted: 0,
  quickDishesCompleted: 0,
  ratedSessions: 0,
};

describe('achievements evaluation', () => {
  it('unlocks UNIQUE_10 at exactly 10 unique dishes and not at 9', () => {
    expect(evaluateAchievements({ ...baseStats, uniqueDishesCompleted: 9 })).not.toContain('UNIQUE_10');
    expect(evaluateAchievements({ ...baseStats, uniqueDishesCompleted: 10 })).toContain('UNIQUE_10');
  });

  it('reports only newly-earned codes', () => {
    const stats = { ...baseStats, completedSessions: 1, completedDraws: 1 };
    const already = new Set(['FIRST_DRAW']);
    const newly = newlyEarnedAchievements(stats, already);
    expect(newly).toContain('FIRST_COOK');
    expect(newly).not.toContain('FIRST_DRAW');
  });
});
