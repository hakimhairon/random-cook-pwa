# AGENTS.md — Random Cook PWA

## Scope

These instructions apply to the entire repository.

## Product intent

Random Cook is a local-first, gamified PWA that removes meal-decision fatigue. The critical path is:

> Personal cookbook → balanced random draw → accept cooking quest → cook → complete → progress

Optimize for a decision in under 10 seconds, dependable offline behavior, safe local persistence, and accessible playful UI.

## Authoritative documents

Read only what the task needs, but resolve conflicts in this order:

1. [Product requirements](docs/PRODUCT-REQUIREMENTS.md)
2. [User stories and acceptance criteria](docs/USER-STORIES-ACCEPTANCE.md)
3. [Data model](docs/DATA-MODEL.md)
4. [Technical architecture](docs/TECHNICAL-ARCHITECTURE.md)
5. [PWA requirements](docs/PWA-REQUIREMENTS.md)
6. [Security, privacy, and accessibility](docs/SECURITY-PRIVACY-ACCESSIBILITY.md)
7. [Gamification system](docs/GAMIFICATION-SYSTEM.md)
8. [UX/UI specification](docs/UX-UI-SPEC.md)
9. [Implementation plan](docs/IMPLEMENTATION-PLAN.md)
10. [Test plan](docs/TEST-PLAN.md)
11. [Seed data](docs/SEED-DATA.md)

If implementation requires changing an invariant, update the applicable documents and add an ADR before or with the code.

## Non-negotiable product invariants

- A draw never selects a dish that violates an explicit filter, archive state, or active cooldown.
- Repeat-avoidance rules may relax only as documented and the UI explains when they do.
- A resolved draw is persisted; refresh never secretly redraws.
- Rerolls are free and have no progression penalty.
- Cooking sessions use immutable recipe snapshots.
- Completion rewards, daily/weekly rewards, and achievements are idempotent.
- Breaks and abandoned quests never subtract XP or shame the user.
- Core add/edit/draw/cook/history/backup behavior works offline.
- No account is required for MVP.
- User recipe text is rendered as text, not trusted HTML.
- Imported data is fully validated before any mutation.
- User data is never sent to external services without an explicit feature and consent.

## Architecture rules

- Use strict TypeScript.
- Domain code must not import React, Dexie, service-worker code, or browser globals.
- Inject clock and random sources into domain/application logic.
- UI uses application use cases and repositories; it does not query IndexedDB directly.
- IndexedDB is the source of truth for persistent entities.
- Use transactions for completion rewards, multi-store imports, and migrations.
- Keep user images in IndexedDB, not Cache Storage.
- Use runtime schemas at forms, imports, migrations, and persistence boundaries.
- Avoid adding dependencies when the platform or existing stack already solves the problem. Pin exact versions when adding any dependency.
- Keep cloud sync behind repository interfaces; do not implement it during MVP unless explicitly requested.

## UI rules

- Draw is the clearest primary action.
- Use the original design tokens and cooking-specific visual language in [UX-UI-SPEC.md](docs/UX-UI-SPEC.md).
- The linked Dribbble shot is inspiration only. Do not copy layouts, assets, illustration, or branding.
- Every feature includes empty, error, offline, and reduced-motion states.
- Use semantic HTML first.
- Minimum primary target size: 44 × 44 CSS px.
- Reordering must work without drag.
- Do not rely on hover, color, motion, sound, or haptics alone.
- Respect system reduced motion and the in-app override.
- Keep celebrations brief, dismissible, and non-blocking.

## Security and content rules

- Do not use unsanitized `innerHTML`.
- Do not place secrets in the client or repository.
- Do not execute content from imports.
- Preserve text data if image persistence fails.
- Do not make medical, allergy-safe, nutrition, or food-safety claims.
- Dietary labels are user organization metadata only.
- Use generic test data; do not add real personal information.

## Working method

1. Read the applicable milestone and requirement IDs.
2. Inspect existing code and scripts before choosing commands or libraries.
3. Create a small ordered task list.
4. Implement one vertical slice at a time: domain → persistence → UI → tests.
5. Validate with the narrowest relevant tests, then typecheck/lint/build for affected scope.
6. Check offline/reload behavior for persistent features.
7. Check keyboard, focus, reduced motion, empty, and error states.
8. Report files changed, acceptance evidence, and unresolved risks.

Do not silently expand scope into P1/P2 features.

## Required tests by change type

| Change | Minimum evidence |
|---|---|
| Domain rule | Unit tests including boundaries |
| Draw behavior | Eligibility + deterministic RNG tests; never-ineligible assertion |
| Persistence/schema | Repository test + close/reopen + migration fixture if version changes |
| Cooking completion | Transaction rollback + duplicate/retry idempotency |
| Progression | Source-key dedupe + threshold/time-period tests |
| UI component | Interaction + keyboard/focus + axe check where available |
| PWA/cache | Production build + offline/deep-link/update scenario |
| Import/export | Invalid-no-mutation + golden round trip |
| Visual/motion | Mobile/desktop + reduced-motion behavior |

## Completion standard

A task is complete only when:

- Acceptance criteria are satisfied with concrete test or manual evidence.
- Relevant validation passes.
- No known blocker/critical defect is left.
- Documentation, data contracts, and fixtures match behavior.
- The response clearly states anything not verified.
