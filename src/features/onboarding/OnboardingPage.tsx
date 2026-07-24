import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCtx } from '@app/hooks';
import { useUiStore } from '@app/store';
import { copy } from '@config/copy';
import { SEED_DISHES } from '@config/seed-data';
import { addStarterDishes, completeOnboarding } from '@app/use-cases/onboarding';
import { Button, Card } from '@components/ui';

export function OnboardingPage() {
  const ctx = useCtx();
  const navigate = useNavigate();
  const bump = useUiStore((s) => s.bumpData);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  function toggle(code: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  async function finishWithStarters() {
    setBusy(true);
    await addStarterDishes(ctx, [...selected]);
    await completeOnboarding(ctx);
    bump();
    navigate('/draw');
  }

  async function addOwn() {
    setBusy(true);
    await completeOnboarding(ctx);
    bump();
    navigate('/cookbook/new');
  }

  return (
    <div className="stack">
      <header>
        <h1 tabIndex={-1}>{copy.onboarding.welcomeTitle}</h1>
        <p className="muted">{copy.onboarding.welcomeBody}</p>
      </header>

      <div className="dish-grid" role="list" aria-label="How Random Cook works">
        {copy.onboarding.loop.map((c) => (
          <Card key={c.title}>
            <h3>{c.title}</h3>
            <p className="muted">{c.body}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h2>Choose starter dishes</h2>
        <p className="muted">Pick at least two. They become editable copies you fully own.</p>
        <ul className="stack-sm" style={{ listStyle: 'none', padding: 0 }}>
          {SEED_DISHES.map((s) => {
            const checked = selected.has(s.code);
            return (
              <li key={s.code}>
                <label className="row" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(s.code)}
                    style={{ width: 'auto', minHeight: 'auto' }}
                  />
                  <span className="grow">
                    <strong>{s.name}</strong>{' '}
                    <span className="muted">
                      · {s.durationMinutes} min · {s.difficulty}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        <p className="muted" style={{ fontSize: '0.85rem' }}>
          {copy.foodSafety}
        </p>
        <div className="stack-sm">
          <Button
            variant="primary"
            block
            disabled={selected.size < 2 || busy}
            onClick={finishWithStarters}
          >
            {copy.onboarding.starterSecondary} ({selected.size} selected)
          </Button>
          <Button variant="ghost" block disabled={busy} onClick={addOwn}>
            {copy.onboarding.buildPrimary}
          </Button>
        </div>
      </Card>
    </div>
  );
}
