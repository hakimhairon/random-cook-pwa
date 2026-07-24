import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCtx, useAsyncData } from '@app/hooks';
import { searchDishes } from '@app/use-cases/cookbook';
import { isCompleteRecipe } from '@domain/dish/dish.rules';
import { copy } from '@config/copy';
import { Card, Chip, EmptyState, LinkButton, Badge } from '@components/ui';

export function CookbookPage() {
  const ctx = useCtx();
  const [search, setSearch] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [tag, setTag] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Cookbook — Random Cook';
  }, []);

  const { data: dishes, loading } = useAsyncData(
    () => searchDishes(ctx, { includeArchived }),
    [includeArchived],
  );

  const allTags = useMemo(() => {
    const set = new Set<string>();
    (dishes ?? []).forEach((d) => d.tags.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [dishes]);

  const filtered = useMemo(() => {
    let list = dishes ?? [];
    const needle = search.trim().toLowerCase();
    if (needle) list = list.filter((d) => d.name.toLowerCase().includes(needle));
    if (tag) list = list.filter((d) => d.tags.includes(tag));
    return list;
  }, [dishes, search, tag]);

  function clearFilters() {
    setSearch('');
    setTag(null);
  }

  return (
    <div className="stack">
      <div className="row-between">
        <h1 tabIndex={-1}>Cookbook</h1>
        <LinkButton to="/cookbook/new" variant="primary">
          + Add dish
        </LinkButton>
      </div>

      <div className="field" style={{ margin: 0 }}>
        <label htmlFor="cookbook-search">Search dishes</label>
        <input
          id="cookbook-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name"
        />
      </div>

      <div className="row" aria-label="Filters">
        {allTags.map((t) => (
          <Chip key={t} label={t} pressed={tag === t} onToggle={() => setTag(tag === t ? null : t)} />
        ))}
        <Chip
          label={includeArchived ? 'Showing archived' : 'Show archived'}
          pressed={includeArchived}
          onToggle={() => setIncludeArchived((v) => !v)}
        />
      </div>

      {loading && <p className="muted">Loading…</p>}

      {!loading && (dishes ?? []).length === 0 && (
        <EmptyState
          title={copy.empty.cookbook.title}
          body={copy.empty.cookbook.body}
          action={<LinkButton to="/cookbook/new" variant="primary">{copy.empty.cookbook.action}</LinkButton>}
        />
      )}

      {!loading && (dishes ?? []).length > 0 && filtered.length === 0 && (
        <EmptyState
          title={copy.empty.search.title}
          body={copy.empty.search.body}
          action={<button className="btn btn-primary" onClick={clearFilters}>{copy.empty.search.action}</button>}
        />
      )}

      <div className="dish-grid">
        {filtered.map((d) => (
          <Card key={d.id}>
            <Link to={`/cookbook/${d.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="dish-thumb tile-placeholder" aria-hidden="true">
                🍲
              </div>
              <h3 style={{ marginTop: 8 }}>
                {d.favorite ? '⭐ ' : ''}
                {d.name}
              </h3>
            </Link>
            <div className="row" style={{ gap: 6 }}>
              {d.durationMinutes && <Badge>{d.durationMinutes} min</Badge>}
              {d.difficulty && <Badge>{d.difficulty}</Badge>}
              {d.status === 'archived' && <Badge warn>Archived</Badge>}
              {!isCompleteRecipe(d) && <Badge warn>Incomplete</Badge>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
