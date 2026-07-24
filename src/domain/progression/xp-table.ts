import { roundToNearest50 } from '../shared/utils';

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number; // cumulative XP required to reach this level
  nextLevelXp: number | null; // cumulative XP for next level, null past table + formula
  xpIntoLevel: number;
  xpForLevel: number; // XP span of the current level
}

interface LevelRow {
  level: number;
  title: string;
  cumulativeXp: number;
}

export const LEVEL_TABLE: readonly LevelRow[] = [
  { level: 1, title: 'Kitchen Newcomer', cumulativeXp: 0 },
  { level: 2, title: 'Prep Helper', cumulativeXp: 100 },
  { level: 3, title: 'Pan Rookie', cumulativeXp: 250 },
  { level: 4, title: 'Flavor Scout', cumulativeXp: 450 },
  { level: 5, title: 'Home Cook', cumulativeXp: 700 },
  { level: 6, title: 'Recipe Ranger', cumulativeXp: 1000 },
  { level: 7, title: 'Spice Tamer', cumulativeXp: 1350 },
  { level: 8, title: 'Meal Maker', cumulativeXp: 1750 },
  { level: 9, title: 'Kitchen Crafter', cumulativeXp: 2200 },
  { level: 10, title: 'Dinner Hero', cumulativeXp: 2700 },
  { level: 11, title: 'Taste Explorer', cumulativeXp: 3250 },
  { level: 12, title: 'Sauce Specialist', cumulativeXp: 3850 },
  { level: 13, title: 'Pantry Pro', cumulativeXp: 4500 },
  { level: 14, title: 'Cuisine Captain', cumulativeXp: 5200 },
  { level: 15, title: 'Flavor Guardian', cumulativeXp: 5950 },
  { level: 16, title: 'Master of Mise', cumulativeXp: 6750 },
  { level: 17, title: 'Culinary Champion', cumulativeXp: 7600 },
  { level: 18, title: 'Kitchen Sage', cumulativeXp: 8500 },
  { level: 19, title: 'Feast Architect', cumulativeXp: 9450 },
  { level: 20, title: 'Legendary Home Cook', cumulativeXp: 10450 },
];

/** Cumulative XP required to reach a given level (works past the table). */
export function cumulativeXpForLevel(level: number): number {
  if (level <= 1) return 0;
  const row = LEVEL_TABLE.find((r) => r.level === level);
  if (row) return row.cumulativeXp;

  // Beyond level 20: nextLevelDelta = roundToNearest50(1000 + (level-20)*100)
  const last = LEVEL_TABLE[LEVEL_TABLE.length - 1]!;
  let cumulative = last.cumulativeXp;
  for (let l = 21; l <= level; l++) {
    cumulative += roundToNearest50(1000 + (l - 20) * 100);
  }
  return cumulative;
}

export function titleForLevel(level: number): string {
  const row = LEVEL_TABLE.find((r) => r.level === level);
  if (row) return row.title;
  return 'Legendary Home Cook';
}

/** Compute the level info from a total XP value (clamped to >= 0). */
export function levelFromXp(totalXp: number): LevelInfo {
  const xp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  // Advance while the next level threshold is satisfied.
  while (cumulativeXpForLevel(level + 1) <= xp) {
    level += 1;
    if (level > 10000) break; // safety
  }
  const currentLevelXp = cumulativeXpForLevel(level);
  const nextLevelXp = cumulativeXpForLevel(level + 1);
  return {
    level,
    title: titleForLevel(level),
    currentLevelXp,
    nextLevelXp,
    xpIntoLevel: xp - currentLevelXp,
    xpForLevel: nextLevelXp - currentLevelXp,
  };
}
