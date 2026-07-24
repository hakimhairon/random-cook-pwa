import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useCtx, useAsyncData } from '@app/hooks';
import { ensureBootstrap } from '@app/use-cases/onboarding';
import { ensureQuests } from '@app/use-cases/quests';
import { getProgressState, getStreak } from '@app/use-cases/progression';
import { levelFromXp } from '@domain/progression/xp-table';
import { Card, ProgressBar, LinkButton, Button, Badge } from '@components/ui';

export function HomePage() {
  const ctx = useCtx();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [ready, setReady] = useState(false);

  const { data: home } = useAsyncData(async () => {
    await ensureBootstrap(ctx);
    const profile = await ctx.repos.profile.get();
    if (!profile?.onboardingCompleted) {
      return { needsOnboarding: true } as const;
    }
    const quests = await ensureQuests(ctx);
    const progress = await getProgressState(ctx);
    const streak = await getStreak(ctx);
    const active = await ctx.repos.sessions.getActive();
    const recent = await ctx.repos.sessions.listCompleted(5);
    const activeDishCount = await ctx.repos.dishes.countActive();
    return {
      needsOnboarding: false as const,
      profile,
      quests,
      progress,
      streak,
      active,
      recent,
      activeDishCount,
    };
  }, []);

  useEffect(() => {
    document.title = 'Random Cook';
    if (home && !home.needsOnboarding && searchParams.get('resume') === '1' && home.active) {
      navigate(`/cook/${home.active.id}`);
    }
    if (home) setReady(true);
  }, [home, searchParams, navigate]);

  if (home?.needsOnboarding) return <Navigate to="/onboarding" replace />;
  if (!ready || !home || home.needsOnboarding) return <p className="muted">Loading…</p>;

  const level = home.progress.level ?? levelFromXp(home.progress.totalXp);
  const dailyQuest = home.quests.find((q) => q.cadence === 'daily');

  return (
    <div className="stack">
      <header className="row-between">
        <div>
          <h1 tabIndex={-1}>
            Hi{home.profile.displayName ? `, ${home.profile.displayName}` : ''} 👋
          </h1>
          <p className="muted">{level.title} · Level {level.level}</p>
        </div>
        <Badge>💰 {home.progress.totalCoins}</Badge>
      </header>

      <Card>
        <div className="row-between">
          <strong>Level {level.level}</strong>
          <span className="muted">
            {level.xpIntoLevel} / {level.nextLevelXp === null ? '∞' : level.xpForLevel} XP
          </span>
        </div>
        <ProgressBar value={level.xpIntoLevel} max={Math.max(1, level.xpForLevel)} label={`Level ${level.level} progress`} />
      </Card>

      {home.active && (
        <Card raised>
          <h2>Active cooking quest</h2>
          <p>{home.active.dish.name}</p>
          <Button variant="primary" onClick={() => navigate(`/cook/${home.active!.id}`)}>
            Resume cooking
          </Button>
        </Card>
      )}

      <Card raised className="stack" style={{ alignItems: 'flex-start' }}>
        <h2>Draw tonight&apos;s meal</h2>
        <p className="muted">One balanced pick from your cookbook.</p>
        <LinkButton to="/draw" variant="accent" className="btn-lg">
          Draw my meal
        </LinkButton>
      </Card>

      {dailyQuest && (
        <Card>
          <div className="row-between">
            <h2>Daily quest</h2>
            <Badge>{dailyQuest.status === 'completed' ? 'Done ✓' : `${dailyQuest.progress}/${dailyQuest.target}`}</Badge>
          </div>
          <p className="muted">{dailyQuest.code.replaceAll('_', ' ').toLowerCase()}</p>
          <ProgressBar value={dailyQuest.progress} max={dailyQuest.target} label="Daily quest progress" />
        </Card>
      )}

      {home.activeDishCount < 5 && (
        <Card>
          <h2>Keep building your cookbook</h2>
          <p className="muted">You have {home.activeDishCount} active dishes. More choices make better draws.</p>
          <LinkButton to="/cookbook/new" variant="primary">
            Add a dish
          </LinkButton>
        </Card>
      )}

      <Card>
        <div className="row-between">
          <h2>Streak</h2>
          <Badge>🔥 {home.streak.currentDays} days</Badge>
        </div>
        <p className="muted">
          {home.streak.currentDays === 0
            ? 'Welcome back—start a new streak today.'
            : `Best: ${home.streak.bestDays} days · Rest Day Tokens: ${home.streak.restDayTokens}`}
        </p>
      </Card>

      {(home.recent ?? []).length > 0 && (
        <Card>
          <h2>Recent meals</h2>
          <ul>
            {home.recent.map((s) => (
              <li key={s.id}>{s.dish.name}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
