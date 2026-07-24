# Data Model — Random Cook PWA

## 1. Data conventions

- IDs are client-generated UUID strings.
- Persist timestamps as ISO 8601 UTC strings.
- Derive local date/week keys at event creation and persist them where reward idempotency requires it.
- Use integer minor units for quantities only when exact conversion is needed; ingredient amount may remain a display string in MVP.
- Store mutable content separately from immutable historical snapshots.
- Soft-delete only where sync/history needs it; MVP dish archive is sufficient before permanent deletion.
- Validate every storage boundary and import with runtime schemas.

```ts
type EntityId = string;
type ISODateTime = string;
type LocalDateKey = string; // YYYY-MM-DD at event location/timezone
type ISOWeekKey = string;   // YYYY-Www
```

## 2. Enumerations

```ts
type Difficulty = 'easy' | 'medium' | 'hard';
type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert' | 'other';
type DishStatus = 'active' | 'archived';
type CookingStatus = 'active' | 'completed' | 'abandoned';
type DrawAction = 'pending' | 'accepted' | 'rerolled' | 'skipped';
type ThemePreference = 'system' | 'light' | 'dark';
type MotionPreference = 'system' | 'full' | 'reduced';
```

## 3. Dish

```ts
interface Dish {
  id: EntityId;
  name: string;
  description?: string;
  imageId?: EntityId;
  servings?: number;
  durationMinutes?: number;
  difficulty?: Difficulty;
  cuisine?: string;
  mealTypes: MealType[];
  dietaryLabels: string[];
  tags: string[];
  ingredients: Ingredient[];
  steps: RecipeStep[];
  favorite: boolean;
  status: DishStatus;
  cooldownUntil?: ISODateTime;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
  archivedAt?: ISODateTime;
}

interface Ingredient {
  id: EntityId;
  name: string;
  amount?: string;
  unit?: string;
  preparation?: string;
  optional: boolean;
  position: number;
}

interface RecipeStep {
  id: EntityId;
  instruction: string;
  durationMinutes?: number;
  tip?: string;
  position: number;
}
```

### Validation

- `name`: trimmed, 1–100 characters.
- `description`: maximum 1,000 characters.
- `servings`: integer, 1–100.
- `durationMinutes`: integer, 1–1,440.
- Ingredient name: trimmed, 1–120 characters.
- Ingredient amount/unit/preparation: each maximum 60/40/120 characters.
- Step instruction: trimmed, 1–1,000 characters.
- Tags/cuisine/labels: normalized for matching, original casing retained for display.
- Position values are rewritten to contiguous zero-based integers when saving.

A “complete recipe” has at least one valid ingredient and one valid step. Incomplete dishes are valid but visually labelled.

## 4. Image asset

```ts
interface ImageAsset {
  id: EntityId;
  blob: Blob;
  mimeType: string;
  width: number;
  height: number;
  byteSize: number;
  sha256?: string;
  createdAt: ISODateTime;
}
```

## 5. Draw filters and events

```ts
interface DrawFilters {
  mealTypes: MealType[];
  maxDurationMinutes?: number;
  difficulties: Difficulty[];
  cuisines: string[];
  dietaryLabels: string[];
  tags: string[];
  favoritesOnly: boolean;
  excludeRecentlyCooked: boolean;
}

interface DrawWeightPolicy {
  favoriteMultiplier: number;      // default 1.25
  neverCookedMultiplier: number;   // default 1.20
  rerollPenaltyFloor: number;      // default 0.60
  recentHistoryWindow: number;     // default 3
}

interface DrawEvent {
  id: EntityId;
  filters: DrawFilters;
  policy: DrawWeightPolicy;
  eligibleDishIds: EntityId[];
  selectedDishId?: EntityId;
  weights?: Record<EntityId, number>;
  reasons: DrawReason[];
  relaxedRules: RelaxedRule[];
  action: DrawAction;
  rerollFromDrawId?: EntityId;
  createdAt: ISODateTime;
  resolvedAt?: ISODateTime;
}

interface DrawReason {
  code: string;
  label: string;
}

interface RelaxedRule {
  code: 'recent-history' | 'immediate-repeat';
  explanation: string;
}
```

Do not persist a raw random number unless development diagnostics require it. Seeded tests operate outside production records.

## 6. Cooking session and immutable snapshot

```ts
interface DishSnapshot {
  sourceDishId: EntityId;
  name: string;
  description?: string;
  imageId?: EntityId;
  servings?: number;
  durationMinutes?: number;
  difficulty?: Difficulty;
  cuisine?: string;
  mealTypes: MealType[];
  dietaryLabels: string[];
  tags: string[];
  ingredients: Ingredient[];
  steps: RecipeStep[];
  snapshotAt: ISODateTime;
}

interface CookingSession {
  id: EntityId;
  drawEventId?: EntityId;
  sourceDishId: EntityId;
  dish: DishSnapshot;
  status: CookingStatus;
  checkedIngredientIds: EntityId[];
  completedStepIds: EntityId[];
  currentStepId?: EntityId;
  startedAt: ISODateTime;
  updatedAt: ISODateTime;
  completedAt?: ISODateTime;
  abandonedAt?: ISODateTime;
  actualServings?: number;
  rating?: 1 | 2 | 3 | 4 | 5;
  note?: string;
  rewardSummary?: RewardSummary;
}

interface RewardSummary {
  progressEventIds: EntityId[];
  xpAwarded: number;
  coinsAwarded: number;
  achievementCodes: string[];
  resultingLevel: number;
}
```

A session completion is idempotent by session ID. `rewardSummary` is written in the same transaction as progression events.

## 7. Progression ledger

```ts
type ProgressEventType =
  | 'onboarding_completed'
  | 'complete_dish_created'
  | 'quest_accepted'
  | 'cooking_completed'
  | 'unique_dish_completed'
  | 'variety_bonus'
  | 'completion_reflection_added'
  | 'daily_quest_completed'
  | 'weekly_quest_completed'
  | 'achievement_unlocked'
  | 'progression_reset';

interface ProgressEvent {
  id: EntityId;
  type: ProgressEventType;
  sourceKey: string;
  xpDelta: number;
  coinDelta: number;
  localDateKey: LocalDateKey;
  isoWeekKey: ISOWeekKey;
  metadata: Record<string, string | number | boolean | null>;
  createdAt: ISODateTime;
}
```

`sourceKey` is unique and encodes idempotency, for example:

```text
cooking-completed:<sessionId>
dish-created:<dishId>
daily-quest:<YYYY-MM-DD>:<questCode>
achievement:<achievementCode>
```

Never store user-authored recipe or note text in progression metadata.

## 8. Achievements and quests

```ts
interface AchievementDefinition {
  code: string;
  name: string;
  description: string;
  tier: 'starter' | 'explorer' | 'mastery';
  xpReward: number;
  coinReward: number;
  iconKey: string;
  hiddenUntilUnlocked: boolean;
}

interface AchievementUnlock {
  id: EntityId;
  achievementCode: string;
  sourceProgressEventId: EntityId;
  unlockedAt: ISODateTime;
}

interface GeneratedQuest {
  id: EntityId;
  code: string;
  cadence: 'daily' | 'weekly';
  periodKey: LocalDateKey | ISOWeekKey;
  target: number;
  progress: number;
  status: 'active' | 'completed' | 'expired' | 'swapped';
  rewardXp: number;
  rewardCoins: number;
  generatedAt: ISODateTime;
  completedAt?: ISODateTime;
}
```

## 9. Streak state

Streak is derivable from completed sessions, but cache it for display and verify it when history changes/imports occur.

```ts
interface StreakState {
  currentDays: number;
  bestDays: number;
  lastCompletionDate?: LocalDateKey;
  restDayTokens: number;
  totalCompletedSessionsAtLastToken: number;
  updatedAt: ISODateTime;
}
```

## 10. Settings and profile

```ts
interface LocalProfile {
  id: EntityId;
  displayName?: string;
  onboardingCompleted: boolean;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

interface AppSettings {
  id: 'app-settings';
  theme: ThemePreference;
  motion: MotionPreference;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  celebrationEnabled: boolean;
  streakVisible: boolean;
  drawAnimationMs: number;
  drawPolicy: DrawWeightPolicy;
  defaultFilters: DrawFilters;
  locale: string;
  updatedAt: ISODateTime;
}
```

## 11. IndexedDB stores and indexes

Suggested Dexie schema concept:

```text
dishes:
  &id, name, status, favorite, updatedAt, archivedAt,
  *mealTypes, cuisine, *dietaryLabels, *tags

images:
  &id, createdAt, sha256

drawEvents:
  &id, selectedDishId, action, createdAt, resolvedAt

cookingSessions:
  &id, sourceDishId, status, startedAt, completedAt,
  [status+updatedAt]

progressEvents:
  &id, &sourceKey, type, localDateKey, isoWeekKey, createdAt

achievementUnlocks:
  &id, &achievementCode, unlockedAt

generatedQuests:
  &id, &[periodKey+code], cadence, status, periodKey

profiles:
  &id

settings:
  &id

streak:
  &id

meta:
  &key
```

Actual syntax must be verified against the installed Dexie version.

## 12. Export bundle

```ts
interface RandomCookExport {
  format: 'random-cook-backup';
  schemaVersion: number;
  appVersion: string;
  exportedAt: ISODateTime;
  profile: LocalProfile;
  settings: AppSettings;
  dishes: Dish[];
  images?: ExportedImage[];
  drawEvents: DrawEvent[];
  cookingSessions: CookingSession[];
  progressEvents: ProgressEvent[];
  achievementUnlocks: AchievementUnlock[];
  generatedQuests: GeneratedQuest[];
}
```

Import process:

1. Parse JSON without mutation.
2. Check format and supported schema version.
3. Validate each collection.
4. Verify referential integrity.
5. Calculate conflict and size summary.
6. Ask for merge or replace confirmation.
7. Write in one transaction.
8. Recalculate derived progression and streak caches.
9. Report accepted, skipped, and invalid records.

## 13. Migration policy

- Database versions are sequential integers.
- Every migration is forward-only and tested from the oldest supported fixture.
- Never mutate immutable snapshots for cosmetic field changes.
- Before destructive migrations, create an internal recoverable export when storage permits.
- A migration failure opens a recovery screen with export/reset options; it must not silently clear data.
- Keep export schema migration functions separate from IndexedDB migrations.

## 14. Referential integrity

- `CookingSession.sourceDishId` may point to a deleted dish; the snapshot remains sufficient.
- `DrawEvent.selectedDishId` may point to a deleted dish; display “Deleted dish” only if no associated session snapshot exists.
- Image cleanup checks all dishes and snapshots before deleting a blob.
- Achievement definitions are application content; unlocks refer by stable code.
- Imports with duplicate `sourceKey` keep one progression event and report deduplication.
