# Technical Architecture — Random Cook PWA

## 1. Architecture goals

- Core functionality works offline and without an account.
- Business rules are deterministic, testable, and independent of UI frameworks.
- Data can later sync to a cloud backend without rewriting feature logic.
- Progression is auditable and duplicate-safe.
- The first implementation remains small enough for one developer.

## 2. Recommended stack

| Area | Recommendation | Reason |
|---|---|---|
| Language | TypeScript with strict mode | Shared contracts and safer migrations |
| UI | React + Vite | Fast PWA-oriented client build |
| Routing | React Router | Explicit screen and deep-link structure |
| Persistence | Dexie over IndexedDB | Transactions, indexes, migrations, offline capacity |
| Validation | Zod | Runtime validation for forms/imports/storage boundaries |
| Forms | React Hook Form | Efficient dynamic ingredient and step arrays |
| App state | Zustand for UI/session state | Small API; persistent entities remain in repositories |
| PWA | `vite-plugin-pwa` / Workbox | Manifest and service-worker integration |
| Unit/integration tests | Vitest + Testing Library | Vite-native test workflow |
| E2E | Playwright | Browser, offline, installability, and viewport testing |
| Accessibility | axe-core + manual testing | Automated and human coverage |

Use pinned versions when dependencies are installed. Do not treat this document as a lockfile.

## 3. Architectural style

Use a feature-oriented layered client:

```text
Presentation (routes, components, view models)
          ↓
Application (use cases and orchestration)
          ↓
Domain (entities, policies, pure calculations)
          ↓
Infrastructure (IndexedDB, service worker, file/image adapters)
```

Rules:

- Domain modules do not import React, Dexie, browser globals, or UI libraries.
- Application use cases depend on repository interfaces.
- IndexedDB implementations satisfy repository interfaces.
- Routes call application use cases; components do not issue raw database queries.
- All timestamps and randomness enter domain logic through injectable ports.

## 4. Suggested source structure

```text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   ├── providers/
│   └── styles/
├── components/
│   ├── ui/
│   ├── navigation/
│   └── feedback/
├── features/
│   ├── onboarding/
│   ├── cookbook/
│   ├── draw/
│   ├── cooking/
│   ├── history/
│   ├── progression/
│   ├── settings/
│   └── backup/
├── domain/
│   ├── dish/
│   ├── draw/
│   ├── cooking/
│   ├── progression/
│   └── shared/
├── data/
│   ├── db/
│   ├── repositories/
│   ├── migrations/
│   └── backup/
├── pwa/
│   ├── registration.ts
│   ├── update-controller.ts
│   └── install-controller.ts
├── services/
│   ├── clock.ts
│   ├── random.ts
│   ├── image.ts
│   └── wake-lock.ts
├── test/
│   ├── factories/
│   └── setup.ts
└── main.tsx
```

Feature folder pattern:

```text
features/draw/
├── components/
├── routes/
├── hooks/
├── draw.use-cases.ts
├── draw.view-model.ts
└── index.ts
```

## 5. Domain services and use cases

### Cookbook

- `CreateDish`
- `UpdateDish`
- `DuplicateDish`
- `ArchiveDish`
- `RestoreDish`
- `DeleteDish`
- `SearchDishes`

### Draw

- `BuildEligiblePool`
- `CalculateDrawWeights`
- `SelectWeightedDish`
- `CreateDrawEvent`
- `ResolveDrawAction`
- `ExplainEmptyPool`

### Cooking

- `AcceptCookingQuest`
- `ResumeCookingQuest`
- `ToggleIngredient`
- `CompleteRecipeStep`
- `AbandonCookingQuest`
- `CompleteCookingQuest`

### Progression

- `RecordProgressEvent`
- `CalculateLevel`
- `EvaluateAchievements`
- `UpdateStreak`
- `GenerateDailyQuest`
- `GenerateWeeklyQuest`

### Backup

- `BuildExportBundle`
- `ValidateImportBundle`
- `PreviewImport`
- `MergeImport`
- `ReplaceFromImport`

## 6. Repository interfaces

```ts
interface DishRepository {
  get(id: string): Promise<Dish | undefined>;
  list(query?: DishQuery): Promise<Dish[]>;
  put(dish: Dish): Promise<void>;
  archive(id: string, at: ISODateTime): Promise<void>;
  deletePermanently(id: string): Promise<void>;
}

interface DrawRepository {
  create(event: DrawEvent): Promise<void>;
  get(id: string): Promise<DrawEvent | undefined>;
  recent(limit: number): Promise<DrawEvent[]>;
}

interface CookingSessionRepository {
  getActive(): Promise<CookingSession | undefined>;
  get(id: string): Promise<CookingSession | undefined>;
  put(session: CookingSession): Promise<void>;
  listCompleted(query?: HistoryQuery): Promise<CookingSession[]>;
}

interface ProgressRepository {
  append(event: ProgressEvent): Promise<'created' | 'duplicate'>;
  listEvents(): Promise<ProgressEvent[]>;
  getAchievement(code: string): Promise<AchievementUnlock | undefined>;
  unlockAchievement(unlock: AchievementUnlock): Promise<'created' | 'duplicate'>;
}
```

Repository method names may vary, but boundaries must remain.

## 7. Randomizer architecture

### Ports

```ts
interface RandomSource {
  nextFloat(): number; // 0 <= n < 1
}

interface Clock {
  now(): Date;
  localDate(): string;
  localIsoWeek(): string;
}
```

Production uses a browser cryptographic random source. Tests use seeded sequences.

### Pure pipeline

```text
all dishes
→ active predicate
→ explicit filters
→ cooldown predicate
→ immediate repeat rule
→ recent history policy with safe fallback
→ weight calculation
→ cumulative weighted selection
→ explanation payload
```

Return a structured result:

```ts
type DrawOutcome =
  | {
      kind: 'selected';
      dishId: string;
      eligibleDishIds: string[];
      weights: Record<string, number>;
      reasons: DrawReason[];
      relaxedRules: RelaxedRule[];
    }
  | {
      kind: 'empty';
      failureCounts: FilterFailureCount[];
      suggestedRelaxations: DrawRelaxation[];
    };
```

Never hide rule relaxation. If recent exclusion was relaxed to find a result, explain it.

## 8. Transaction boundaries

Use one IndexedDB transaction for:

- Completing a cooking session + appending XP event + streak update + achievement unlocks.
- Replacing all local data during import.
- Applying a schema migration that transforms multiple stores.

If secondary effects fail, the transaction rolls back. UI celebrations occur only after commit.

## 9. State ownership

| State | Owner |
|---|---|
| Dishes, sessions, events, settings | IndexedDB repositories |
| Current route and URL filters | Router/search params |
| Open sheet/dialog, transient animation phase | UI store/component state |
| Active form draft | Form state + debounced draft store |
| Derived XP/level/achievement progress | Selector from event ledger, optionally cached |
| Service-worker update readiness | PWA update controller |
| Network status | Browser signal treated as advisory only |

Do not duplicate persistent entities into a global store as a second source of truth.

## 10. Error handling

Define typed application errors:

- `ValidationError`
- `NotFoundError`
- `NoEligibleDishError` only if outcome union is not used
- `ActiveSessionConflictError`
- `StorageQuotaError`
- `ImportVersionError`
- `ImportValidationError`
- `MigrationError`

Map errors to helpful UI messages at route/view-model boundaries. Log technical details locally in development; do not expose stack traces to users.

## 11. Images

- Accept JPEG, PNG, WebP, and device-supported HEIC only when decodable.
- Decode client-side and produce a normalized WebP/JPEG derivative.
- Correct orientation.
- Default maximum long edge: 1600 px.
- Default target: ≤500 KB per image.
- Store blobs separately from dish records.
- Deleting/replacing an image cleans up unreferenced blobs transactionally where possible.
- Export may package images as base64 only with a size warning, or provide text-only export; document chosen behavior in UI.

## 12. Optional sync architecture

Cloud sync is not MVP, but repositories must not assume local-only IDs.

Future synchronization fields:

- Stable UUIDs generated client-side
- `createdAt`, `updatedAt`, `deletedAt`
- Per-entity revision or logical clock
- Last-write-wins only for scalar metadata
- Explicit conflict UI for ingredients and recipe steps
- Encrypted transport and authenticated row ownership

Do not build premature sync infrastructure; preserve replaceable repository boundaries.

## 13. Observability

Development builds may provide:

- Local event inspector
- IndexedDB schema/version view
- Randomizer explanation panel
- Service-worker state panel
- Import validation report

Production errors should be recoverable without requiring remote telemetry. If remote error reporting is later added, scrub dish names, ingredients, recipe content, notes, and image data.

## 14. Performance budget

- Initial compressed JavaScript: target ≤200 KB; hard review threshold 300 KB.
- Initial compressed CSS: target ≤50 KB.
- Avoid loading achievement galleries or full history on the draw route.
- Lazy-load edit, progress, and data-management routes.
- Use responsive images and generated placeholders.
- Do not precache user images in the service-worker cache; IndexedDB owns them.

## 15. Engineering definition of done

A feature is done when:

1. Domain rules have unit tests.
2. Persistent changes survive reload and offline mode.
3. Empty, error, and reduced-motion states are implemented.
4. Keyboard and screen-reader semantics are reviewed.
5. No raw storage operations leak into presentation components.
6. Acceptance criteria are mapped to tests or manual evidence.
7. Relevant Markdown is updated if a behavior or decision changes.
