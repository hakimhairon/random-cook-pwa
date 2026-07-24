import { useEffect, useMemo, useState } from 'react';
import { useCtx, useAsyncData } from '@app/hooks';
import { getProgressState, getStreak } from '@app/use-cases/progression';
import { ACHIEVEMENTS } from '@domain/progression/achievements.defs';
import { LEVEL_TABLE, levelFromXp } from '@domain/progression/xp-table';
import { Card, Badge, ProgressBar } from '@components/ui';

type Tab = 'journey' | 'achievements' | 'atlas' | 'stats';

export default function ProgressPage() {
  const ctx = useCtx();
  const [tab, setTab] = useState<Tab>('journey');

  useEffect(() => {
    document.title = 'Progress — Random Cook';
  }, []);

  const { data } = useAsyncData(async () => {
    const progress = await getProgressState(ctx);
    const streak = await getStreak(ctx);
    const unlocks = await ctx.repos.progress.listAchievements();
    const completed = await ctx.repos.sessions.listCompleted();
    const dishes = await ctx.repos.dishes.list({ includeArchived: true });
    return { progress, streak, unlocks, completed, dishes };
  }, []);

  const unlockedCodes = useMemo(
    () => new Set((data?.unlocks ?? []).map((u) => u.achievementCode)),
    [data],
  );

  if (!data) return <p className="muted">Loading…</p>;

  const level = data.progress.level ?? levelFromXp(data.progress.totalXp);
  const uniqueDishes = new Set(data.completed.map((s) => s.sourceDishId)).size;

  const regions = new Map<string, { total: number; cooked: Set<string> }>();
  for (const d of data.dishes) {
    const key = d.cuisine ?? 'Uncategorized';
    if (!regions.has(key)) regions.set(key, { total: 0, cooked: new Set() });
    regions.get(key)!.total += 1;
  }
  for (const s of data.completed) {
    const key = s.dish.cuisine ?? 'Uncategorized';
    if (regions.has(key)) regions.get(key)!.cooked.add(s.sourceDishId);
  }

  return (
    <div className="stack">
      <h1 tabIndex={-1}>Progress</h1>

      <Card>
        <div className="row-between">
          <strong>{level.title} · Level {level.level}</strong>
          <Badge>{data.progress.totalXp} XP</Badge>
        </div>
        <ProgressBar value={level.xpIntoLevel} max={Math.max(1, level.xpForLevel)} label={`Level ${level.level} progress`} />
      </Card>

      <div className="row" role="tablist" aria-label="Progress views">
        {(['journey', 'achievements', 'atlas', 'stats'] as Tab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={`chip ${tab === t ? 'chip-active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'journey' && (
        <div className="stack-sm">
          {LEVEL_TABLE.map((row) => {
            const state = level.level > row.level ? 'done' : level.level === row.level ? 'current' : 'locked';
            return (
              <div key={row.level} className={`milestone-node ${state === 'current' ? 'current' : ''}`}>
                <span aria-hidden="true">{state === 'done' ? '✓' : state === 'current' ? '★' : '○'}</span>
                <div className="grow">
                  <strong>Level {row.level} — {row.title}</strong>
                  <div className="muted">{row.cumulativeXp} XP · {state}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'achievements' && (
        <div className="dish-grid">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = unlockedCodes.has(a.code);
            return (
              <Card key={a.code}>
                <div className="row-between">
                  <strong>{unlocked ? '🏅' : '🔒'} {a.name}</strong>
                  <Badge>{a.tier}</Badge>
                </div>
                <p className="muted">{a.description}</p>
                <p className="muted" style={{ fontSize: '0.8rem' }}>
                  {unlocked ? 'Unlocked' : `Reward: ${a.xpReward} XP`}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'atlas' && (
        <div className="stack-sm">
          {[...regions.entries()].map(([name, r]) => (
            <Card key={name}>
              <div className="row-between">
                <strong>{name}</strong>
                <Badge>{r.cooked.size} / {r.total} explored</Badge>
              </div>
              <ProgressBar value={r.cooked.size} max={Math.max(1, r.total)} label={`${name} exploration`} />
            </Card>
          ))}
          {regions.size === 0 && <p className="muted">Add dishes to reveal Flavor Atlas regions.</p>}
        </div>
      )}

      {tab === 'stats' && (
        <Card>
          <ul>
            <li>Total meals cooked: {data.completed.length}</li>
            <li>Unique dishes: {uniqueDishes}</li>
            <li>Current streak: {data.streak.currentDays} days</li>
            <li>Best streak: {data.streak.bestDays} days</li>
            <li>Level: {level.level} ({level.title})</li>
            <li>Total XP: {data.progress.totalXp}</li>
            <li>Coins: {data.progress.totalCoins}</li>
          </ul>
        </Card>
      )}
    </div>
  );
}
