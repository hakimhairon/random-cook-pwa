import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCtx, useAsyncData } from '@app/hooks';
import { useUiStore } from '@app/store';
import { createDish, updateDish } from '@app/use-cases/cookbook';
import type { DishFormValues } from '@domain/dish/dish.schema';
import { DishForm, emptyDishForm } from './DishForm';
import type { Dish } from '@domain/dish/dish.entity';

function dishToForm(dish: Dish): DishFormValues {
  return {
    name: dish.name,
    ...(dish.description ? { description: dish.description } : {}),
    ...(dish.servings ? { servings: dish.servings } : {}),
    ...(dish.durationMinutes ? { durationMinutes: dish.durationMinutes } : {}),
    ...(dish.difficulty ? { difficulty: dish.difficulty } : {}),
    ...(dish.cuisine ? { cuisine: dish.cuisine } : {}),
    mealTypes: [...dish.mealTypes],
    dietaryLabels: [...dish.dietaryLabels],
    tags: [...dish.tags],
    ingredients: dish.ingredients.map((i) => ({ ...i })),
    steps: dish.steps.map((s) => ({ ...s })),
  };
}

export function DishFormPage({ mode }: { mode: 'new' | 'edit' }) {
  const ctx = useCtx();
  const navigate = useNavigate();
  const params = useParams();
  const bump = useUiStore((s) => s.bumpData);
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    document.title = `${mode === 'new' ? 'Add dish' : 'Edit dish'} — Random Cook`;
  }, [mode]);

  const { data: dish, loading } = useAsyncData(
    () => (mode === 'edit' && params.dishId ? ctx.repos.dishes.get(params.dishId) : Promise.resolve(undefined)),
    [mode, params.dishId],
  );

  if (mode === 'edit' && loading) return <p className="muted">Loading…</p>;

  const dishId = mode === 'edit' && dish ? dish.id : 'new';
  const initial = mode === 'edit' && dish ? dishToForm(dish) : emptyDishForm();

  async function handleSubmit(values: DishFormValues, andDraw: boolean) {
    if (mode === 'edit' && dish) {
      await updateDish(ctx, dish.id, values);
      pushToast('Dish saved.');
    } else {
      await createDish(ctx, values);
      pushToast('Dish added.');
    }
    bump();
    navigate(andDraw ? '/draw' : '/cookbook');
  }

  return (
    <div className="stack">
      <h1 tabIndex={-1}>{mode === 'new' ? 'Add dish' : 'Edit dish'}</h1>
      <DishForm
        key={dishId}
        dishId={dishId}
        initial={initial}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}
