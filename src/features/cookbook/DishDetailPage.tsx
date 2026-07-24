import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCtx, useAsyncData } from '@app/hooks';
import { useUiStore } from '@app/store';
import {
  archiveDish,
  restoreDish,
  duplicateDish,
  deleteDishPermanently,
  setFavorite,
} from '@app/use-cases/cookbook';
import { acceptQuest } from '@app/use-cases/cooking';
import { isCompleteRecipe } from '@domain/dish/dish.rules';
import { Button, Card, Badge, LinkButton } from '@components/ui';
import { ConfirmDialog } from '@components/Dialog';

export function DishDetailPage() {
  const ctx = useCtx();
  const navigate = useNavigate();
  const { dishId } = useParams();
  const bump = useUiStore((s) => s.bumpData);
  const pushToast = useUiStore((s) => s.pushToast);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: dish, loading } = useAsyncData(
    () => (dishId ? ctx.repos.dishes.get(dishId) : Promise.resolve(undefined)),
    [dishId],
  );

  useEffect(() => {
    if (dish) document.title = `${dish.name} — Random Cook`;
  }, [dish]);

  if (loading) return <p className="muted">Loading…</p>;
  if (!dish) return <p className="muted">Dish not found.</p>;

  async function startCooking() {
    if (!dish) return;
    try {
      const session = await acceptQuest(ctx, dish.id);
      bump();
      navigate(`/cook/${session.id}`);
    } catch {
      pushToast('You already have an active cooking session. Resume or stop it first.');
    }
  }

  return (
    <div className="stack">
      <h1 tabIndex={-1}>{dish.name}</h1>
      <div className="row">
        {dish.durationMinutes && <Badge>{dish.durationMinutes} min</Badge>}
        {dish.difficulty && <Badge>{dish.difficulty}</Badge>}
        {dish.cuisine && <Badge>{dish.cuisine}</Badge>}
        {dish.mealTypes.map((m) => (
          <Badge key={m}>{m}</Badge>
        ))}
        {dish.status === 'archived' ? (
          <Badge warn>Archived — not in draws</Badge>
        ) : (
          <Badge>Included in draw</Badge>
        )}
        {!isCompleteRecipe(dish) && <Badge warn>Incomplete recipe</Badge>}
      </div>

      {dish.description && <p>{dish.description}</p>}

      <Card>
        <h2>Ingredients</h2>
        {dish.ingredients.length === 0 ? (
          <p className="muted">No ingredients added.</p>
        ) : (
          <ul>
            {dish.ingredients.map((i) => (
              <li key={i.id}>
                {i.name}
                {i.optional ? ' (optional)' : ''}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2>Method</h2>
        {dish.steps.length === 0 ? (
          <p className="muted">No steps added.</p>
        ) : (
          <ol>
            {dish.steps.map((s) => (
              <li key={s.id} style={{ marginBottom: 8 }}>
                {s.instruction}
              </li>
            ))}
          </ol>
        )}
      </Card>

      <div className="row">
        <Button variant="primary" onClick={startCooking} disabled={dish.status === 'archived'}>
          Start cooking
        </Button>
        <LinkButton to={`/cookbook/${dish.id}/edit`}>Edit</LinkButton>
        <Button
          onClick={async () => {
            await setFavorite(ctx, dish.id, !dish.favorite);
            bump();
          }}
        >
          {dish.favorite ? '⭐ Unfavorite' : '☆ Favorite'}
        </Button>
        <Button
          onClick={async () => {
            const copy = await duplicateDish(ctx, dish.id);
            bump();
            navigate(`/cookbook/${copy.id}`);
          }}
        >
          Duplicate
        </Button>
        {dish.status === 'active' ? (
          <Button
            onClick={async () => {
              await archiveDish(ctx, dish.id);
              bump();
              pushToast('Dish archived.');
            }}
          >
            Archive
          </Button>
        ) : (
          <>
            <Button
              onClick={async () => {
                await restoreDish(ctx, dish.id);
                bump();
                pushToast('Dish restored.');
              }}
            >
              Restore
            </Button>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              Delete permanently
            </Button>
          </>
        )}
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete this dish permanently?"
          message="Completed cooking history keeps its own recipe snapshot and will remain readable. This removes the dish from your cookbook."
          confirmLabel="Delete permanently"
          danger
          onCancel={() => setConfirmDelete(false)}
          onConfirm={async () => {
            await deleteDishPermanently(ctx, dish.id);
            bump();
            setConfirmDelete(false);
            navigate('/cookbook');
          }}
        />
      )}
    </div>
  );
}
