import { useEffect, useRef, useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import type { DishFormValues } from '@domain/dish/dish.schema';
import { MEAL_TYPES, DIFFICULTIES, SUGGESTED_CUISINES } from '@domain/shared/types';
import { Button, Card, Chip } from '@components/ui';

const DRAFT_PREFIX = 'rc-dish-draft:';

export function emptyDishForm(): DishFormValues {
  return {
    name: '',
    mealTypes: [],
    dietaryLabels: [],
    tags: [],
    ingredients: [],
    steps: [],
  };
}

interface DishFormProps {
  dishId: string;
  initial: DishFormValues;
  onSubmit: (values: DishFormValues, andDraw: boolean) => Promise<void>;
  onCancel: () => void;
}

export function DishForm({ dishId, initial, onSubmit, onCancel }: DishFormProps) {
  const draftKey = `${DRAFT_PREFIX}${dishId}`;
  const { register, control, handleSubmit, watch, reset, getValues, formState } =
    useForm<DishFormValues>({ defaultValues: initial });
  const ingredients = useFieldArray({ control, name: 'ingredients' });
  const steps = useFieldArray({ control, name: 'steps' });
  const [draftAvailable, setDraftAvailable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadedDraft = useRef(false);

  // Offer draft recovery on mount.
  useEffect(() => {
    if (loadedDraft.current) return;
    loadedDraft.current = true;
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) setDraftAvailable(true);
    } catch {
      /* ignore */
    }
  }, [draftKey]);

  // Autosave draft (debounced) on change.
  useEffect(() => {
    const sub = watch((value) => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(value));
      } catch {
        /* ignore quota */
      }
    });
    return () => sub.unsubscribe();
  }, [watch, draftKey]);

  function clearDraft() {
    try {
      localStorage.removeItem(draftKey);
    } catch {
      /* ignore */
    }
    setDraftAvailable(false);
  }

  function recoverDraft() {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) reset(JSON.parse(raw) as DishFormValues);
    } catch {
      /* ignore */
    }
    setDraftAvailable(false);
  }

  const mealTypes = watch('mealTypes');

  function toggleMeal(meal: string) {
    const current = getValues('mealTypes');
    const next = current.includes(meal as never)
      ? current.filter((m) => m !== meal)
      : [...current, meal as never];
    reset({ ...getValues(), mealTypes: next });
  }

  async function submit(values: DishFormValues, andDraw: boolean) {
    if (!values.name.trim()) {
      setError('Enter a dish name');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(values, andDraw);
      clearDraft();
    } catch {
      setError('Check the highlighted fields. Your draft is still here.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="stack"
      onSubmit={handleSubmit((v) => submit(v, false))}
      aria-describedby={error ? 'form-error' : undefined}
    >
      {draftAvailable && (
        <div className="banner" role="region" aria-label="Recover draft">
          <span>You have an unsaved draft for this dish.</span>
          <div className="row">
            <Button type="button" variant="primary" onClick={recoverDraft}>
              Recover draft
            </Button>
            <Button type="button" variant="ghost" onClick={clearDraft}>
              Discard
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p id="form-error" className="field-error" role="alert">
          {error}
        </p>
      )}

      <Card>
        <h2>Essentials</h2>
        <div className="field">
          <label htmlFor="dish-name">Dish name (required)</label>
          <input id="dish-name" type="text" {...register('name')} autoComplete="off" />
        </div>
        <div className="row">
          <div className="field grow">
            <label htmlFor="dish-duration">Duration (min)</label>
            <input
              id="dish-duration"
              type="number"
              min={1}
              max={1440}
              {...register('durationMinutes', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })}
            />
          </div>
          <div className="field grow">
            <label htmlFor="dish-servings">Servings</label>
            <input
              id="dish-servings"
              type="number"
              min={1}
              max={100}
              {...register('servings', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })}
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="dish-difficulty">Difficulty</label>
          <select id="dish-difficulty" {...register('difficulty', { setValueAs: (v) => (v === '' ? undefined : v) })}>
            <option value="">—</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>Meal types</legend>
          <div className="row">
            {MEAL_TYPES.map((m) => (
              <Chip
                key={m}
                label={m}
                pressed={mealTypes.includes(m)}
                onToggle={() => toggleMeal(m)}
              />
            ))}
          </div>
        </fieldset>
      </Card>

      <Card>
        <div className="row-between">
          <h2>Ingredients</h2>
          <Button
            type="button"
            onClick={() =>
              ingredients.append({ id: '', name: '', optional: false, position: ingredients.fields.length })
            }
          >
            Add ingredient
          </Button>
        </div>
        {ingredients.fields.length === 0 && <p className="muted">No ingredients yet.</p>}
        <ul className="stack-sm" style={{ listStyle: 'none', padding: 0 }}>
          {ingredients.fields.map((field, index) => (
            <li key={field.id} className="row">
              <input
                aria-label={`Ingredient ${index + 1}`}
                type="text"
                className="grow"
                {...register(`ingredients.${index}.name` as const)}
              />
              <Controller
                control={control}
                name={`ingredients.${index}.optional` as const}
                render={({ field: f }) => (
                  <label className="row" style={{ gap: 4 }}>
                    <input
                      type="checkbox"
                      checked={f.value}
                      onChange={(e) => f.onChange(e.target.checked)}
                      style={{ width: 'auto', minHeight: 'auto' }}
                    />
                    optional
                  </label>
                )}
              />
              <Button
                type="button"
                aria-label={`Move ingredient ${index + 1} up`}
                disabled={index === 0}
                onClick={() => ingredients.move(index, index - 1)}
              >
                ↑
              </Button>
              <Button
                type="button"
                aria-label={`Move ingredient ${index + 1} down`}
                disabled={index === ingredients.fields.length - 1}
                onClick={() => ingredients.move(index, index + 1)}
              >
                ↓
              </Button>
              <Button type="button" variant="ghost" aria-label={`Remove ingredient ${index + 1}`} onClick={() => ingredients.remove(index)}>
                ✕
              </Button>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <div className="row-between">
          <h2>Method</h2>
          <Button
            type="button"
            onClick={() => steps.append({ id: '', instruction: '', position: steps.fields.length })}
          >
            Add step
          </Button>
        </div>
        {steps.fields.length === 0 && <p className="muted">No steps yet.</p>}
        <ol className="stack-sm">
          {steps.fields.map((field, index) => (
            <li key={field.id} className="row">
              <textarea
                aria-label={`Step ${index + 1}`}
                className="grow"
                {...register(`steps.${index}.instruction` as const)}
              />
              <div className="stack-sm">
                <Button
                  type="button"
                  aria-label={`Move step ${index + 1} up`}
                  disabled={index === 0}
                  onClick={() => steps.move(index, index - 1)}
                >
                  ↑
                </Button>
                <Button
                  type="button"
                  aria-label={`Move step ${index + 1} down`}
                  disabled={index === steps.fields.length - 1}
                  onClick={() => steps.move(index, index + 1)}
                >
                  ↓
                </Button>
                <Button type="button" variant="ghost" aria-label={`Remove step ${index + 1}`} onClick={() => steps.remove(index)}>
                  ✕
                </Button>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <h2>Details</h2>
        <div className="field">
          <label htmlFor="dish-cuisine">Cuisine</label>
          <input id="dish-cuisine" type="text" list="cuisine-list" {...register('cuisine', { setValueAs: (v) => (v === '' ? undefined : v) })} />
          <datalist id="cuisine-list">
            {SUGGESTED_CUISINES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <div className="field">
          <label htmlFor="dish-desc">Notes / description</label>
          <textarea id="dish-desc" {...register('description', { setValueAs: (v) => (v === '' ? undefined : v) })} />
        </div>
        <TagEditor control={control} name="tags" label="Tags" />
        <TagEditor control={control} name="dietaryLabels" label="Dietary labels" />
        <p className="muted" style={{ fontSize: '0.85rem' }}>
          Labels are personal organization only. Always verify ingredients and allergens yourself.
        </p>
      </Card>

      <div className="row" style={{ position: 'sticky', bottom: 84, background: 'var(--color-bg)', padding: '8px 0' }}>
        <Button type="submit" variant="primary" disabled={saving}>
          Save
        </Button>
        <Button type="button" variant="accent" disabled={saving} onClick={handleSubmit((v) => submit(v, true))}>
          Save and draw
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        {formState.isDirty && <span className="muted" style={{ fontSize: '0.8rem' }}>Draft autosaving…</span>}
      </div>
    </form>
  );
}

function TagEditor({
  control,
  name,
  label,
}: {
  control: import('react-hook-form').Control<DishFormValues>;
  name: 'tags' | 'dietaryLabels';
  label: string;
}) {
  const [value, setValue] = useState('');
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className="field">
          <label htmlFor={`tag-${name}`}>{label}</label>
          <div className="row">
            <input
              id={`tag-${name}`}
              type="text"
              className="grow"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const v = value.trim();
                  if (v && !field.value.includes(v)) field.onChange([...field.value, v]);
                  setValue('');
                }
              }}
            />
            <Button
              type="button"
              onClick={() => {
                const v = value.trim();
                if (v && !field.value.includes(v)) field.onChange([...field.value, v]);
                setValue('');
              }}
            >
              Add
            </Button>
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            {field.value.map((t: string) => (
              <button
                key={t}
                type="button"
                className="chip"
                onClick={() => field.onChange(field.value.filter((x: string) => x !== t))}
                aria-label={`Remove ${t}`}
              >
                {t} ✕
              </button>
            ))}
          </div>
        </div>
      )}
    />
  );
}
