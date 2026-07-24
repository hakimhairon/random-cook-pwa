import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCtx, useAsyncData } from '@app/hooks';
import { useUiStore } from '@app/store';
import {
  toggleIngredient,
  completeStep,
  uncompleteStep,
  setCurrentStep,
  abandonQuest,
  completeCooking,
  addReflection,
} from '@app/use-cases/cooking';
import { allStepsComplete } from '@domain/cooking/session.rules';
import { ACHIEVEMENTS_BY_CODE } from '@domain/progression/achievements.defs';
import type { RewardSummary } from '@domain/cooking/cooking.entity';
import { requestWakeLock, type WakeLockHandle } from '@services/device';
import { Button, Card, ProgressBar, Badge } from '@components/ui';
import { ConfirmDialog } from '@components/Dialog';

export function CookingPage() {
  const ctx = useCtx();
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const bump = useUiStore((s) => s.bumpData);
  const announce = useUiStore((s) => s.announce);
  const celebrate = useUiStore((s) => s.celebrate);

  const [tab, setTab] = useState<'ingredients' | 'steps'>('ingredients');
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const [confirmComplete, setConfirmComplete] = useState(false);
  const [reward, setReward] = useState<RewardSummary | null>(null);
  const [rating, setRating] = useState<number | undefined>(undefined);
  const [note, setNote] = useState('');
  const [wakeSupported, setWakeSupported] = useState<boolean | null>(null);
  const wakeRef = useRef<WakeLockHandle | null>(null);

  const { data: session, loading, reload } = useAsyncData(
    () => (sessionId ? ctx.repos.sessions.get(sessionId) : Promise.resolve(undefined)),
    [sessionId],
  );

  useEffect(() => {
    document.title = 'Cooking — Random Cook';
    let active = true;
    void requestWakeLock().then((handle) => {
      if (!active) {
        void handle.release();
        return;
      }
      wakeRef.current = handle;
      setWakeSupported(handle.supported);
    });
    return () => {
      active = false;
      void wakeRef.current?.release();
    };
  }, []);

  if (loading) return <p className="muted">Loading…</p>;
  if (!session) return <p className="muted">Session not found.</p>;

  const dish = session.dish;
  const completedSteps = session.completedStepIds.length;
  const totalSteps = dish.steps.length;

  async function onComplete() {
    if (!sessionId) return;
    const summary = await completeCooking(ctx, sessionId);
    setReward(summary);
    bump();
    const achievements = summary.achievementCodes.map((code) => {
      const def = ACHIEVEMENTS_BY_CODE[code];
      return { name: def?.name ?? code, reason: def?.description ?? '' };
    });
    celebrate({
      title: 'Cooking quest complete!',
      detail: `+${summary.xpAwarded} XP · +${summary.coinsAwarded} coins`,
      achievements,
    });
    announce(`Quest complete. Earned ${summary.xpAwarded} XP.`);
  }

  // Completion summary view.
  if (reward) {
    return (
      <div className="stack">
        <h1 tabIndex={-1}>Quest complete!</h1>
        <Card raised className="stack">
          <p>
            <strong>+{reward.xpAwarded} XP</strong> · +{reward.coinsAwarded} coins · Level {reward.resultingLevel}
          </p>
          {reward.achievementCodes.length > 0 && (
            <div className="row">
              {reward.achievementCodes.map((c) => (
                <Badge key={c} warn>
                  🏅 {ACHIEVEMENTS_BY_CODE[c]?.name ?? c}
                </Badge>
              ))}
            </div>
          )}
        </Card>
        <Card className="stack">
          <h2>How did it go? (optional)</h2>
          <div className="row" role="group" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <Button key={n} variant={rating === n ? 'primary' : 'default'} onClick={() => setRating(n)} aria-pressed={rating === n}>
                {n}★
              </Button>
            ))}
          </div>
          <textarea aria-label="Note" placeholder="Add a note" value={note} onChange={(e) => setNote(e.target.value)} />
          <Button
            onClick={async () => {
              if (!sessionId) return;
              await addReflection(ctx, sessionId, rating as 1 | 2 | 3 | 4 | 5 | undefined, note || undefined);
              bump();
              announce('Reflection saved.');
            }}
          >
            Save reflection
          </Button>
        </Card>
        <div className="row">
          <Button variant="primary" onClick={() => navigate('/history')}>
            Done
          </Button>
          <Button onClick={() => navigate('/draw')}>Cook again</Button>
          <Button variant="ghost" onClick={() => navigate('/progress')}>
            View progress
          </Button>
        </div>
      </div>
    );
  }

  const currentStep = dish.steps.find((s) => s.id === session.currentStepId) ?? dish.steps[0];

  return (
    <div className="stack">
      <div className="row-between">
        <h1 tabIndex={-1}>{dish.name}</h1>
        <Button variant="ghost" onClick={() => setConfirmAbandon(true)}>
          Stop
        </Button>
      </div>

      {wakeSupported === false && (
        <p className="muted" role="note">
          Keep your screen awake manually while cooking. Your progress will still save.
        </p>
      )}

      <div className="row" role="tablist" aria-label="Cooking view">
        <Button role="tab" aria-selected={tab === 'ingredients'} variant={tab === 'ingredients' ? 'primary' : 'default'} onClick={() => setTab('ingredients')}>
          Ingredients
        </Button>
        <Button role="tab" aria-selected={tab === 'steps'} variant={tab === 'steps' ? 'primary' : 'default'} onClick={() => setTab('steps')}>
          Steps
        </Button>
      </div>

      {tab === 'ingredients' && (
        <Card>
          {dish.ingredients.length === 0 ? (
            <p className="muted">No ingredients listed.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {dish.ingredients.map((i) => {
                const checked = session.checkedIngredientIds.includes(i.id);
                return (
                  <li key={i.id} style={{ marginBottom: 8 }}>
                    <label className="row" style={{ gap: 8, fontSize: '1.1rem' }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        style={{ width: 24, height: 24, minHeight: 'auto' }}
                        onChange={async () => {
                          if (sessionId) await toggleIngredient(ctx, sessionId, i.id);
                          reload();
                        }}
                      />
                      <span>
                        {i.name}
                        {i.optional ? ' (optional)' : ''}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {tab === 'steps' && (
        <Card className="stack">
          <ProgressBar value={completedSteps} max={Math.max(1, totalSteps)} label={`Steps completed: ${completedSteps} of ${totalSteps}`} />
          {currentStep ? (
            <div className="stack">
              <p className="muted">
                Step {(currentStep.position ?? 0) + 1} of {totalSteps}
              </p>
              <p className="cooking-step">{currentStep.instruction}</p>
              <div className="row">
                <Button
                  variant="primary"
                  onClick={async () => {
                    if (sessionId) await completeStep(ctx, sessionId, currentStep.id);
                    announce(`Step ${(currentStep.position ?? 0) + 1} complete.`);
                    reload();
                  }}
                >
                  Mark step done
                </Button>
              </div>
              <details>
                <summary>All steps</summary>
                <ol>
                  {dish.steps.map((s) => {
                    const done = session.completedStepIds.includes(s.id);
                    return (
                      <li key={s.id} style={{ marginBottom: 6 }}>
                        <span>{done ? '✓ ' : ''}{s.instruction}</span>{' '}
                        <button
                          className="btn btn-ghost"
                          style={{ minHeight: 32, padding: '2px 8px' }}
                          onClick={async () => {
                            if (!sessionId) return;
                            if (done) await uncompleteStep(ctx, sessionId, s.id);
                            else await setCurrentStep(ctx, sessionId, s.id);
                            reload();
                          }}
                        >
                          {done ? 'Undo' : 'Go to'}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </details>
            </div>
          ) : (
            <p className="muted">No steps in this recipe. You can finish when ready.</p>
          )}
        </Card>
      )}

      <div className="row" style={{ position: 'sticky', bottom: 84 }}>
        <Button
          variant="accent"
          className="btn-lg"
          onClick={() => {
            if (!allStepsComplete(session)) setConfirmComplete(true);
            else void onComplete();
          }}
        >
          Finish cooking
        </Button>
      </div>

      {confirmAbandon && (
        <ConfirmDialog
          title="Stop this cooking session?"
          message="Your progress will not earn a completion, but nothing is taken away. The dish stays available to draw again."
          confirmLabel="Stop cooking session"
          danger
          onCancel={() => setConfirmAbandon(false)}
          onConfirm={async () => {
            if (sessionId) await abandonQuest(ctx, sessionId);
            bump();
            navigate('/');
          }}
        />
      )}

      {confirmComplete && (
        <ConfirmDialog
          title="Finish now?"
          message="Some steps are not marked complete. Finish anyway?"
          confirmLabel="Finish cooking"
          onCancel={() => setConfirmComplete(false)}
          onConfirm={() => {
            setConfirmComplete(false);
            void onComplete();
          }}
        />
      )}
    </div>
  );
}
