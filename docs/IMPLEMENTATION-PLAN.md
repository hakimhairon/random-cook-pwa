# Implementation Plan — Random Cook PWA

## 1. Delivery strategy

Build vertical slices in dependency order. Each milestone must leave the production build runnable and tested. Do not implement later gamification before the core draw and cooking session are reliable.

Suggested cadence for one developer: 7–10 milestones of 1–3 focused days each. Time is an estimate, not a commitment.

## 2. Definition of ready

A milestone is ready when:

- Referenced requirements and acceptance scenarios are identified.
- Data contracts and migration impact are understood.
- Empty, error, offline, and reduced-motion states are listed.
- Required original assets are available or placeholders are explicitly allowed.
- Any new dependency has a clear need and pinned version.

## 3. Milestone 0 — Project foundation

### Deliverables

- Create Vite React TypeScript app with strict TypeScript.
- Add formatting, lint, unit-test, component-test, and E2E configuration.
- Establish path aliases and feature-oriented folders from [TECHNICAL-ARCHITECTURE.md](TECHNICAL-ARCHITECTURE.md).
- Implement design tokens, global reset, typography, focus ring, light/dark themes, and reduced-motion baseline.
- Create `AppShell`, route error boundary, responsive navigation shell, and placeholder routes.
- Configure manifest and placeholder original icons.
- Configure production-only service-worker registration without aggressive runtime caching yet.
- Add CI workflow for typecheck, lint, unit tests, and production build if repository hosting supports it.

### Validation gate

- Typecheck passes.
- Lint passes.
- Unit test sample passes.
- Production build succeeds.
- All routes render at 320 px and desktop widths.
- Keyboard can move through navigation.
- Manifest and icon paths resolve.

## 4. Milestone 1 — Domain and storage foundation

### Deliverables

- Implement domain contracts and runtime schemas from [DATA-MODEL.md](DATA-MODEL.md).
- Add clock, UUID, and random-source ports.
- Configure Dexie database, version 1 stores, repositories, and transaction helpers.
- Add test database utilities and migration fixtures.
- Implement settings/profile defaults.
- Implement image adapter interface with an in-memory/test implementation; defer polishing compression UI.
- Add a developer data inspector only behind a development flag.

### Tests

- Entity validation boundaries.
- Ingredient/step ordering normalization.
- Repository CRUD and indexes.
- Transaction rollback.
- Duplicate progression `sourceKey` rejection.
- Database reopen persistence.

### Validation gate

A fixture dish can be written, reloaded, queried, archived, and restored through repository interfaces with no React dependency in domain modules.

## 5. Milestone 2 — Onboarding and cookbook vertical slice

### Deliverables

- First-run routing and Add → Draw → Cook introduction.
- Starter dish selection using [SEED-DATA.md](SEED-DATA.md).
- Cookbook list, search, sort, active/archive filters, no-photo state.
- Add/edit dish form with dynamic ingredients and recipe steps.
- Reorder controls with drag enhancement and keyboard buttons.
- Draft autosave/recovery.
- Dish detail, favorite, duplicate, archive, restore, delete confirmation.
- Basic image select, normalize, preview, replace, and remove.

### Acceptance coverage

US-ONB-01 through US-ONB-03; US-DISH-01 through US-DISH-07.

### Validation gate

A new user can create three dishes, restart the browser, edit one, archive one, and recover an interrupted draft. Keyboard-only creation succeeds.

## 6. Milestone 3 — Balanced random draw

### Deliverables

- Pure eligibility pipeline.
- Filter schema, filter tray, persisted defaults, and eligible count.
- Recent history and cooldown policies.
- Weight calculator and injected weighted random selection.
- Structured selected/empty outcomes with explanations.
- Draw arena, presentation state machine, result route, and stable persisted result.
- Accept, reroll, skip today, and undo skip actions.
- Reduced-motion reveal.

### Required unit tests

- No ineligible dish can be selected.
- Boundary random values select first/last weighted intervals correctly.
- Zero/invalid weights are rejected or normalized safely.
- Immediate repeat is excluded when an alternative exists.
- Recent-history exclusion relaxes only when necessary.
- Cooldown and explicit filters are never silently relaxed.
- Seeded random source produces deterministic outcomes.
- Distribution smoke test stays within tolerance for equal and weighted pools; this is diagnostic, not proof of randomness.

### Acceptance coverage

US-DRW-01 through US-DRW-08.

### Validation gate

At least 10,000 generated unit-test draws complete without selecting an ineligible dish. Empty pools provide actionable relaxations.

## 7. Milestone 4 — Cooking mode and history

### Deliverables

- Accept draw into an immutable recipe snapshot.
- Active-session conflict handling.
- Ingredients/steps cooking mode with persistent progress.
- Optional Wake Lock adapter with fallback.
- Finish and abandon actions.
- Transactional completion and history record.
- Rating/note editing with one-time reflection reward hook.
- History list/detail and deleted-source behavior.

### Acceptance coverage

US-COOK-01 through US-COOK-06; US-HIS-01.

### Validation gate

Refresh at every cooking step preserves state. Repeating completion concurrently or after reload produces one completion and one reward source key.

## 8. Milestone 5 — Progression and game layer

### Deliverables

- Progress event ledger and selectors.
- XP threshold table and level calculation.
- Completion reward policy.
- Achievement definitions/evaluator/unlock store.
- Streak and Rest Day Token calculation.
- Daily and weekly quest generation.
- Home quest cards and level summary.
- Progress Journey, Achievements, Flavor Atlas, and text-equivalent Stats.
- Celebration queue, sound/haptic adapters, and independent preferences.
- Reduced-motion celebration variants.

### Acceptance coverage

US-GAM-01 through US-GAM-06; US-HIS-02.

### Validation gate

Progression can be rebuilt from events. Every reward source is idempotent. Clock/timezone fixtures cover same day, next day, skipped day with token, year boundary, and daylight-saving transitions where applicable.

## 9. Milestone 6 — Backup, settings, and data controls

### Deliverables

- Versioned export builder.
- Optional include-images mode with size estimate.
- Import parser, runtime validation, reference checks, and preview.
- Transactional merge and replace.
- Duplicate event/source-key handling.
- Settings groups and randomness explanation.
- Reset progression and delete-all workflows with distinct confirmations.
- Quota warning and recovery actions.

### Acceptance coverage

US-DAT-01 through US-DAT-05.

### Validation gate

Golden backup fixtures round-trip with stable IDs, ordered ingredients/steps, snapshots, and no duplicated rewards. Invalid imports mutate nothing.

## 10. Milestone 7 — Complete PWA behavior

### Deliverables

- Final original icons, maskable icon, screenshots, manifest, and shortcuts.
- App-shell precache and documented runtime caching strategies.
- Navigation fallback and deep-link reload.
- Offline banner and network-only fallback pattern.
- Install offer after value and Settings entry.
- Waiting-service-worker update controller with safe draft handling.
- Old-cache cleanup.
- Platform install guidance.

### Acceptance coverage

US-PWA-01 through US-PWA-04 and the PWA scenario in [PWA-REQUIREMENTS.md](PWA-REQUIREMENTS.md).

### Validation gate

A production build completes the full core loop in airplane mode after first online load. Updates do not lose drafts or loop reloads.

## 11. Milestone 8 — Accessibility, performance, and resilience hardening

### Deliverables

- Keyboard and focus review of every P0 route.
- Screen-reader announcements and route titles.
- 200% zoom and 320 px reflow fixes.
- Axe automated coverage.
- Error and storage-quota simulation.
- Lazy-route and bundle optimization.
- Long-content, no-photo, 1,000-dish, and 5,000-dish tests.
- Browser support pass.
- CSP and production header documentation/configuration.
- Food-safety and privacy copy.

### Acceptance coverage

US-A11Y-01 through US-A11Y-03 and security/accessibility gates.

### Validation gate

No serious axe findings, no inaccessible P0 action, performance budgets reviewed, and documented manual VoiceOver/browser checks completed.

## 12. Milestone 9 — Release candidate

### Deliverables

- Execute complete [TEST-PLAN.md](TEST-PLAN.md).
- Run release journey on clean profiles.
- Verify migration from earliest supported test database.
- Verify backup restore into clean current build.
- Replace remaining placeholders.
- Review all user-facing copy.
- Produce release notes, known limitations, and rollback instructions.

### Release gate

All Must requirements in [PRODUCT-REQUIREMENTS.md](PRODUCT-REQUIREMENTS.md) have linked evidence; no release blocker remains.

## 13. Dependency order

```text
Foundation
  └─ Domain/storage
      ├─ Onboarding/cookbook
      │   └─ Draw
      │       └─ Cooking/history
      │           └─ Progression
      └─ Backup/settings (after stable schemas)
All vertical slices
  └─ Complete PWA behavior
      └─ Hardening
          └─ Release candidate
```

## 14. Suggested pull request boundaries

1. `chore/foundation`
2. `feat/storage-domain`
3. `feat/cookbook-onboarding`
4. `feat/random-draw`
5. `feat/cooking-history`
6. `feat/progression`
7. `feat/backup-settings`
8. `feat/pwa-offline`
9. `chore/accessibility-performance`
10. `release/mvp`

Keep schema migrations and their tests in the same change. Avoid mixing broad visual restyling with draw/business-rule changes.

## 15. Decision log required during implementation

Create `docs/decisions/ADR-NNN-title.md` when changing:

- Framework or persistence library
- Randomization/fairness rules
- Export schema compatibility
- Progression economy or streak semantics
- Cloud sync/privacy model
- Service-worker update strategy
- Accessibility target or browser support

ADR template:

```markdown
# ADR-NNN — Title

## Status
Proposed | Accepted | Superseded

## Context
Why a decision is needed.

## Decision
What was chosen.

## Consequences
Benefits, costs, risks, and migration impact.

## References
Requirements, tests, or issues.
```

## 16. Definition of done

A task is not complete until:

- Acceptance criteria pass.
- Relevant unit/integration/E2E tests exist.
- Typecheck, lint, and build pass.
- Offline and reload behavior are checked when persistence is affected.
- Keyboard, focus, error, empty, and reduced-motion behavior are handled.
- No new serious automated accessibility finding is introduced.
- Documentation and schema fixtures reflect the behavior.
