import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCtx, useAsyncData } from '@app/hooks';
import { copy } from '@config/copy';
import { Card, EmptyState, LinkButton, Badge } from '@components/ui';

export function HistoryPage() {
  const ctx = useCtx();
  useEffect(() => {
    document.title = 'History — Random Cook';
  }, []);
  const { data: sessions, loading } = useAsyncData(() => ctx.repos.sessions.listCompleted(), []);

  return (
    <div className="stack">
      <h1 tabIndex={-1}>Cooking history</h1>
      {loading && <p className="muted">Loading…</p>}
      {!loading && (sessions ?? []).length === 0 && (
        <EmptyState
          title={copy.empty.history.title}
          body={copy.empty.history.body}
          action={<LinkButton to="/draw" variant="primary">{copy.empty.history.action}</LinkButton>}
        />
      )}
      <div className="stack-sm">
        {(sessions ?? []).map((s) => (
          <Card key={s.id}>
            <Link to={`/history/${s.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="row-between">
                <strong>{s.dish.name}</strong>
                {s.rating && <Badge>{s.rating}★</Badge>}
              </div>
              <div className="muted" style={{ fontSize: '0.85rem' }}>
                {s.completedAt ? new Date(s.completedAt).toLocaleString() : ''}
              </div>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function HistoryDetailPage() {
  const ctx = useCtx();
  const { sessionId } = useParams();
  const { data, loading } = useAsyncData(async () => {
    if (!sessionId) return undefined;
    const session = await ctx.repos.sessions.get(sessionId);
    if (!session) return { session: undefined, source: undefined };
    const source = await ctx.repos.dishes.get(session.sourceDishId);
    return { session, source };
  }, [sessionId]);

  useEffect(() => {
    if (data?.session) document.title = `${data.session.dish.name} — History`;
  }, [data]);

  if (loading) return <p className="muted">Loading…</p>;
  if (!data?.session) return <p className="muted">History entry not found.</p>;

  const { session, source } = data;
  const snapshot = session.dish;
  const sourceChanged = !source;
  const sourceEdited = source && source.updatedAt > snapshot.snapshotAt;

  return (
    <div className="stack">
      <h1 tabIndex={-1}>{snapshot.name}</h1>
      <p className="muted">
        Cooked {session.completedAt ? new Date(session.completedAt).toLocaleString() : ''}
      </p>
      {sourceChanged && (
        <div className="banner" role="note">
          The original dish was removed. This shows the recipe snapshot used during cooking.
        </div>
      )}
      {sourceEdited && (
        <div className="banner" role="note">
          The source recipe has changed since this cook. This shows the snapshot used at the time.
        </div>
      )}
      {session.rating && <p>Rating: {session.rating}★</p>}
      {session.note && (
        <Card>
          <h2>Note</h2>
          <p>{session.note}</p>
        </Card>
      )}
      <Card>
        <h2>Ingredients (snapshot)</h2>
        <ul>
          {snapshot.ingredients.map((i) => (
            <li key={i.id}>{i.name}{i.optional ? ' (optional)' : ''}</li>
          ))}
        </ul>
      </Card>
      <Card>
        <h2>Method (snapshot)</h2>
        <ol>
          {snapshot.steps.map((s) => (
            <li key={s.id} style={{ marginBottom: 6 }}>{s.instruction}</li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
