import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useCtx, useAsyncData } from '@app/hooks';
import { useUiStore } from '@app/store';
import { getDrawEvent, reroll, markAccepted, skipToday, undoSkip } from '@app/use-cases/draw';
import { acceptQuest } from '@app/use-cases/cooking';
import { Button, Card, Badge } from '@components/ui';
import { ConfirmDialog } from '@components/Dialog';

export function DrawResultPage() {
  const ctx = useCtx();
  const { drawId } = useParams();
  const navigate = useNavigate();
  const bump = useUiStore((s) => s.bumpData);
  const announce = useUiStore((s) => s.announce);
  const pushToast = useUiStore((s) => s.pushToast);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [conflict, setConflict] = useState(false);
  const [skippedInfo, setSkippedInfo] = useState<string | null>(null);

  const { data, loading } = useAsyncData(async () => {
    if (!drawId) return undefined;
    const event = await getDrawEvent(ctx, drawId);
    if (!event?.selectedDishId) return { event: undefined, dish: undefined };
    const dish = await ctx.repos.dishes.get(event.selectedDishId);
    return { event, dish };
  }, [drawId]);

  const event = data?.event;
  const dish = data?.dish;

  useEffect(() => {
    if (dish) {
      document.title = `Tonight's pick: ${dish.name}`;
      headingRef.current?.focus();
      announce(`Tonight's pick: ${dish.name}`);
    }
  }, [dish, announce]);

  if (loading) return <p className="muted">Loading…</p>;
  if (!event || !dish) return <p className="muted">This draw is no longer available.</p>;

  async function accept(force = false) {
    if (!dish || !event) return;
    try {
      const session = await acceptQuest(ctx, dish.id, event.id, { force });
      await markAccepted(ctx, event.id);
      bump();
      navigate(`/cook/${session.id}`);
    } catch {
      setConflict(true);
    }
  }

  async function doReroll() {
    if (!event) return;
    const result = await reroll(ctx, event.id);
    bump();
    if (result.outcome.kind === 'selected' && result.drawEvent) {
      navigate(`/draw/result/${result.drawEvent.id}`);
    } else {
      pushToast('No other dishes available to reroll.');
    }
  }

  async function doSkip() {
    if (!event) return;
    await skipToday(ctx, event.id);
    bump();
    setSkippedInfo(dish!.id);
    announce(`${dish!.name} skipped for today.`);
  }

  return (
    <div className="stack">
      <h1 ref={headingRef} tabIndex={-1}>
        Tonight&apos;s pick: {dish.name}
      </h1>

      <Card raised className="reveal stack">
        <div className="dish-thumb tile-placeholder" aria-hidden="true">
          🍲
        </div>
        <div className="row">
          {dish.durationMinutes && <Badge>{dish.durationMinutes} min</Badge>}
          {dish.difficulty && <Badge>{dish.difficulty}</Badge>}
          {dish.cuisine && <Badge>{dish.cuisine}</Badge>}
        </div>
        {event.reasons.length > 0 && (
          <div>
            <h2>Why this dish?</h2>
            <ul className="reason-list">
              {event.reasons.map((r) => (
                <li key={r.code}>
                  <span className="badge">{r.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {event.relaxedRules.map((r) => (
          <p key={r.code} className="muted" role="note">
            ⓘ {r.explanation}
          </p>
        ))}
      </Card>

      {skippedInfo ? (
        <div className="banner">
          <span>Skipped for today.</span>
          <Button
            onClick={async () => {
              await undoSkip(ctx, skippedInfo, event.id);
              bump();
              setSkippedInfo(null);
            }}
          >
            Undo skip
          </Button>
        </div>
      ) : (
        <div className="row">
          <Button variant="primary" className="btn-lg" onClick={() => accept()}>
            Accept quest
          </Button>
          <Button onClick={doReroll}>Pick another</Button>
          <Link className="btn btn-ghost" to={`/cookbook/${dish.id}`}>
            View recipe
          </Link>
          <Button variant="ghost" onClick={doSkip}>
            Skip today
          </Button>
        </div>
      )}

      {conflict && (
        <ConfirmDialog
          title="You already have an active cooking session"
          message="Resume it, or stop it and start this one?"
          confirmLabel="Stop current and start"
          onCancel={() => setConflict(false)}
          onConfirm={() => {
            setConflict(false);
            void accept(true);
          }}
        >
          <Button
            variant="primary"
            block
            onClick={async () => {
              const active = await ctx.repos.sessions.getActive();
              if (active) navigate(`/cook/${active.id}`);
            }}
          >
            Resume current session
          </Button>
        </ConfirmDialog>
      )}
    </div>
  );
}
