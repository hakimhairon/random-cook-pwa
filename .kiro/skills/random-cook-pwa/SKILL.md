---
name: random-cook-pwa
description: Build and maintain the Random Cook (CookQuest) gamified, local-first PWA. Use for cookbook and recipe CRUD, balanced meal drawing, cooking sessions, XP/levels/streaks/achievements, original gamified UI, IndexedDB persistence, offline/install behavior, backup/import, accessibility, and testing.
---

# Random Cook PWA implementation skill

## Goal

Implement a dependable mobile-first PWA that lets a user draw what to cook from their own menu, follow ingredients and recipe steps, and earn gentle game progress. The app must reduce decisions rather than create more configuration.

## Start every task this way

1. Read [README.md](../../../README.md).
2. Identify the requested feature and its requirement/story IDs.
3. Read only the applicable source documents listed below.
4. Inspect the current code, package scripts, data schema, and tests before editing.
5. Create a short ordered task list.
6. Implement the smallest complete vertical slice.
7. Run relevant validation and report concrete evidence.

## Source-of-truth order

When documents conflict, use this precedence:

1. [Product requirements](../../../docs/PRODUCT-REQUIREMENTS.md)
2. [Acceptance criteria](../../../docs/USER-STORIES-ACCEPTANCE.md)
3. [Data model](../../../docs/DATA-MODEL.md)
4. [Technical architecture](../../../docs/TECHNICAL-ARCHITECTURE.md)
5. [PWA requirements](../../../docs/PWA-REQUIREMENTS.md)
6. [Security/privacy/accessibility](../../../docs/SECURITY-PRIVACY-ACCESSIBILITY.md)
7. [Gamification system](../../../docs/GAMIFICATION-SYSTEM.md)
8. [UX/UI specification](../../../docs/UX-UI-SPEC.md)
9. [Implementation plan](../../../docs/IMPLEMENTATION-PLAN.md)
10. [Test plan](../../../docs/TEST-PLAN.md)

Read focused skill references as needed:

- [Product invariants](references/product-rules.md)
- [Architecture guardrails](references/architecture-guardrails.md)
- [Design system](references/design-system.md)
- [Definition of done](references/definition-of-done.md)

## Non-negotiable outcomes

- The main Draw action is reachable quickly and usable offline.
- Explicit filters, archive state, and cooldown are never silently ignored.
- Recent-history exclusion may relax only according to documented fallback rules and must be explained.
- A resolved draw remains stable across refresh.
- Rerolls are free.
- Cooking uses immutable recipe snapshots.
- Completion and progression rewards are transactionally idempotent.
- Gamification never removes XP or uses guilt for breaks.
- Imports validate before mutation.
- User content is plain text and remains local by default.
- All motion has an equivalent reduced-motion state.
- The Dribbble link is visual direction only; create original cooking-specific work.

## Implementation workflow

### 1. Map behavior before code

State:

- Requirement and acceptance IDs
- Domain invariants involved
- Persistent records affected
- Offline and update implications
- Empty/error/reduced-motion states
- Tests that prove completion

If the request changes a documented invariant, propose/update an ADR and matching documents rather than silently diverging.

### 2. Build domain-first

For business behavior:

1. Define or update runtime-valid data contracts.
2. Implement pure domain rules.
3. Inject time and randomness.
4. Add boundary and deterministic tests.
5. Add repository/application orchestration.
6. Build UI against use cases, not direct database calls.

### 3. Persist safely

- Use IndexedDB repositories as the persistent source of truth.
- Use UUIDs and ISO UTC timestamps.
- Use a unique `sourceKey` for every reward-producing event.
- Use a transaction for cooking completion/rewards, imports, and multi-store migrations.
- Keep recipe snapshots immutable.
- Preserve recipe text if photo processing/storage fails.
- Never silently reset on migration failure.

### 4. Design the interface

- Mobile first; support 320 px width through desktop.
- Maintain five primary destinations: Home, Cookbook, Draw, Progress, Settings.
- Make Draw visually prominent without breaking semantic navigation.
- Use rounded tactile cards, visible progress, warm reward accents, and original cooking imagery.
- Implement keyboard focus, touch target, screen-reader, contrast, zoom, and reduced-motion requirements.
- Keep celebration under two seconds and immediately dismissible.

### 5. Validate proportionally

At minimum:

- Domain change: targeted unit tests.
- Persistence change: transaction/reopen and migration tests.
- UI change: interaction, keyboard/focus, and accessibility checks.
- PWA change: production build and offline/deep-link/update smoke test.
- Import change: invalid-no-mutation and round-trip tests.
- Before milestone completion: typecheck, lint, affected tests, production build.

Use project-defined scripts. Do not invent command names without reading `package.json` or repository instructions.

## Feature playbooks

### Cookbook or recipe changes

Read:

- Product requirements §6.2
- Data model §§3–4
- Acceptance US-DISH-*
- UX add/detail/cookbook sections

Preserve nested order and IDs, draft recovery, archive/history semantics, and keyboard reorder alternatives.

### Draw changes

Read:

- Product requirements §§6.3–6.4
- Acceptance US-DRW-*
- Product invariants reference

Keep the pipeline pure. Test deterministic edge values and assert no ineligible dish is selected. Presentation timing must not alter selection.

### Cooking/history changes

Read:

- Product requirements §§6.5–6.6
- Data model §6
- Acceptance US-COOK-* and US-HIS-*

Persist progress immediately, snapshot on accept, and award completion once.

### Gamification changes

Read all of [GAMIFICATION-SYSTEM.md](../../../docs/GAMIFICATION-SYSTEM.md) plus the progression ledger model. Treat economy changes as product changes requiring tests and documentation. Never derive authoritative XP only from mutable counters.

### PWA changes

Read all of [PWA-REQUIREMENTS.md](../../../docs/PWA-REQUIREMENTS.md). Do not cache user photos in Cache Storage. Handle updates without losing drafts or causing reload loops.

### Backup/import changes

Validate the whole bundle and show preview before mutation. Use a transaction. Deduplicate progression by stable IDs/source keys. Test malformed, future-version, oversized, conflicting, and rollback cases.

## Scope control

Unless explicitly requested, do not add:

- Cloud accounts/sync
- Public/social recipes
- AI-generated recipe content
- Nutrition or medical recommendations
- Grocery/delivery integrations
- Paid currency or monetized randomness
- P1/P2 features from the requirements

## Response format after implementation

Report concisely:

1. What changed
2. Requirement/story IDs satisfied
3. Files changed
4. Validation commands and results
5. Anything not verified or deferred
