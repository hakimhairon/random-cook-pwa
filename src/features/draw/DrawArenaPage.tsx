import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCtx, useAsyncData } from '@app/hooks';
import { useUiStore } from '@app/store';
import { previewEligible, performDraw } from '@app/use-cases/draw';
import { searchDishes } from '@app/use-cases/cookbook';
import { DEFAULT_DRAW_FILTERS, type DrawFilters } from '@domain/draw/draw.entity';
import { MEAL_TYPES, DIFFICULTIES } from '@domain/shared/types';
import { Button, Card, Chip, LinkButton } from '@components/ui';

export function DrawArenaPage() {
  const ctx = useCtx();
  const navigate = useNavigate();
  const bump = useUiStore((s) => s.bumpData);
  const announce = useUiStore((s) => s.announce);
  const [filters, setFilters] = useState<DrawFilters>(DEFAULT_DRAW_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [emptyInfo, setEmptyInfo] = useState<{ counts: { label: string; matchingCount: number }[]; relaxations: { code: string; label: string }[] } | null>(null);

  useEffect(() => {
    document.title = 'Draw — Random Cook';
    void ctx.repos.settings.get().then((s) => {
      if (s) setFilters(s.defaultFilters);
    });
  }, [ctx]);

  const { data: activeDishes } = useAsyncData(() => searchDishes(ctx), []);
  const activeCount = activeDishes?.length ?? 0;

  const { data: preview } = useAsyncData(() => previewEligible(ctx, filters), [JSON.stringify(filters)]);
  const eligibleCount = preview && preview.kind === 'selected' ? preview.eligibleDishIds.length : 0;

  const cuisines = useMemo(() => {
    const set = new Set<string>();
    (activeDishes ?? []).forEach((d) => d.cuisine && set.add(d.cuisine));
    return [...set].sort();
  }, [activeDishes]);

  function toggleArray<K extends keyof DrawFilters>(key: K, value: string) {
    setFilters((f) => {
      const arr = f[key] as unknown as string[];
      const next = arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value];
      return { ...f, [key]: next };
    });
  }

  async function doDraw() {
    setDrawing(true);
    setEmptyInfo(null);
    announce(`Drawing from ${eligibleCount} eligible dishes`);
    const result = await performDraw(ctx, filters);
    setDrawing(false);
    if (result.outcome.kind === 'empty') {
      setEmptyInfo({
        counts: result.outcome.failureCounts,
        relaxations: result.outcome.suggestedRelaxations,
      });
      announce('No dishes match all filters.');
      return;
    }
    bump();
    navigate(`/draw/result/${result.drawEvent!.id}`);
  }

  if (activeCount < 2) {
    return (
      <div className="stack">
        <h1 tabIndex={-1}>Draw</h1>
        <Card className="stack">
          <h2>Add a few more choices first</h2>
          <p className="muted">
            Random Cook needs at least two active dishes to make a balanced pick.
          </p>
          <div className="row">
            <LinkButton to="/cookbook/new" variant="primary">
              Add dish
            </LinkButton>
            <LinkButton to="/onboarding" variant="ghost">
              Select starter dishes
            </LinkButton>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="row-between">
        <h1 tabIndex={-1}>Draw your meal</h1>
        <span className="badge" aria-live="polite">
          {eligibleCount} eligible
        </span>
      </div>

      <div className="draw-arena stack" style={{ alignItems: 'center' }}>
        <div className={`draw-card ${drawing ? 'shuffle' : ''}`} aria-hidden="true" style={{ width: 160, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
          🍽️
        </div>
        <Button variant="accent" className="btn-lg" onClick={doDraw} disabled={drawing || eligibleCount === 0}>
          {drawing ? 'Drawing…' : 'Draw my meal'}
        </Button>
        <Button variant="ghost" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
          {showFilters ? 'Hide filters' : 'Filters'}
        </Button>
      </div>

      {emptyInfo && (
        <Card className="stack">
          <h2>Nothing matches every filter</h2>
          <ul>
            {emptyInfo.counts.map((c) => (
              <li key={c.label}>
                {c.label} — {c.matchingCount} dishes
              </li>
            ))}
          </ul>
          <div className="row">
            {emptyInfo.relaxations.map((r) => (
              <Button
                key={r.code}
                onClick={() => {
                  if (r.code === 'includeRecent') setFilters((f) => ({ ...f, excludeRecentlyCooked: false }));
                  else if (r.code === 'raiseDuration') setFilters((f) => ({ ...f, maxDurationMinutes: undefined }));
                  else if (r.code === 'clearAll') setFilters(DEFAULT_DRAW_FILTERS);
                  setEmptyInfo(null);
                }}
              >
                {r.label}
              </Button>
            ))}
          </div>
        </Card>
      )}

      {showFilters && (
        <Card className="stack">
          <h2>Filters</h2>
          <fieldset style={{ border: 0, padding: 0 }}>
            <legend>Meal type</legend>
            <div className="row">
              {MEAL_TYPES.map((m) => (
                <Chip key={m} label={m} pressed={filters.mealTypes.includes(m)} onToggle={() => toggleArray('mealTypes', m)} />
              ))}
            </div>
          </fieldset>
          <fieldset style={{ border: 0, padding: 0 }}>
            <legend>Difficulty</legend>
            <div className="row">
              {DIFFICULTIES.map((d) => (
                <Chip key={d} label={d} pressed={filters.difficulties.includes(d)} onToggle={() => toggleArray('difficulties', d)} />
              ))}
            </div>
          </fieldset>
          {cuisines.length > 0 && (
            <fieldset style={{ border: 0, padding: 0 }}>
              <legend>Cuisine</legend>
              <div className="row">
                {cuisines.map((c) => (
                  <Chip key={c} label={c} pressed={filters.cuisines.includes(c)} onToggle={() => toggleArray('cuisines', c)} />
                ))}
              </div>
            </fieldset>
          )}
          <div className="field">
            <label htmlFor="max-duration">Max duration (min) — unknown durations are excluded</label>
            <input
              id="max-duration"
              type="number"
              min={1}
              value={filters.maxDurationMinutes ?? ''}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  maxDurationMinutes: e.target.value === '' ? undefined : Number(e.target.value),
                }))
              }
            />
          </div>
          <label className="row" style={{ gap: 6 }}>
            <input
              type="checkbox"
              checked={filters.favoritesOnly}
              onChange={(e) => setFilters((f) => ({ ...f, favoritesOnly: e.target.checked }))}
              style={{ width: 'auto', minHeight: 'auto' }}
            />
            Favorites only
          </label>
          <label className="row" style={{ gap: 6 }}>
            <input
              type="checkbox"
              checked={filters.excludeRecentlyCooked}
              onChange={(e) => setFilters((f) => ({ ...f, excludeRecentlyCooked: e.target.checked }))}
              style={{ width: 'auto', minHeight: 'auto' }}
            />
            Avoid recently cooked
          </label>
          <Button variant="ghost" onClick={() => setFilters(DEFAULT_DRAW_FILTERS)}>
            Clear all filters
          </Button>
        </Card>
      )}
    </div>
  );
}
