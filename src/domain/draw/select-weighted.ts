import type { RandomSource } from '../shared/ports';

/**
 * Cumulative-interval weighted selection.
 * - rand=0 selects the first candidate with a positive weight.
 * - rand→1 selects the last positive candidate.
 * - Single candidate is always selected.
 * - Ignores non-positive / NaN / infinite weights.
 * - If all weights are non-positive, falls back to a uniform pick.
 */
export function selectWeighted(
  ids: readonly string[],
  weights: Record<string, number>,
  random: RandomSource,
): string | undefined {
  if (ids.length === 0) return undefined;
  if (ids.length === 1) return ids[0];

  const usable: { id: string; weight: number }[] = [];
  let total = 0;
  for (const id of ids) {
    const w = weights[id];
    if (typeof w === 'number' && Number.isFinite(w) && w > 0) {
      usable.push({ id, weight: w });
      total += w;
    }
  }

  if (usable.length === 0 || total <= 0) {
    // All-zero fallback: uniform selection over the eligible pool.
    const idx = Math.min(ids.length - 1, Math.floor(random.nextFloat() * ids.length));
    return ids[idx];
  }

  const target = random.nextFloat() * total;
  let cumulative = 0;
  for (const entry of usable) {
    cumulative += entry.weight;
    if (target < cumulative) return entry.id;
  }
  // Floating-point edge (rand→1): return the last positive candidate.
  return usable[usable.length - 1]?.id;
}
