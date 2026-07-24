# Random Cook PWA

> A local-first, installable cooking decision app that turns “What should I eat?” into a quick, playful draw.

**Working product name:** Random Cook  
**Gamified experience name:** CookQuest  
**Status:** Product and implementation specification  
**Primary platform:** Mobile-first Progressive Web App (PWA)

## Product vision

Random Cook removes meal-decision fatigue. A user builds a personal cookbook, taps one large **Draw** action, and receives a dish to cook. Each result becomes a small cooking quest with ingredients, recipe steps, XP, streaks, levels, and achievements.

The primary outcome is simple:

> From opening the app to choosing a meal in under 10 seconds.

## Core experience

1. Add dishes with ingredients and recipe steps.
2. Choose optional filters such as meal type, time, cuisine, or available ingredients.
3. Draw a dish from the eligible collection.
4. Accept the result, reroll, or temporarily skip it.
5. Follow the cooking steps and mark the meal complete.
6. Earn progress without turning cooking into a chore.

## Documentation map

### Product and experience

- [Product requirements](docs/PRODUCT-REQUIREMENTS.md) — scope, functional requirements, business rules, and success measures.
- [Gamification system](docs/GAMIFICATION-SYSTEM.md) — XP, levels, streaks, quests, badges, and anti-abuse rules.
- [UX/UI specification](docs/UX-UI-SPEC.md) — navigation, screens, flows, visual language, states, and responsive behavior.
- [User stories and acceptance criteria](docs/USER-STORIES-ACCEPTANCE.md) — implementation-ready stories in Given/When/Then form.
- [Seed content](docs/SEED-DATA.md) — sample dishes, categories, achievements, and onboarding content.

### Engineering

- [Technical architecture](docs/TECHNICAL-ARCHITECTURE.md) — recommended stack, modules, boundaries, and offline-first strategy.
- [Data model](docs/DATA-MODEL.md) — entities, TypeScript contracts, indexes, validation, and migration rules.
- [PWA requirements](docs/PWA-REQUIREMENTS.md) — manifest, service worker, caching, installation, and offline behavior.
- [Security, privacy, and accessibility](docs/SECURITY-PRIVACY-ACCESSIBILITY.md) — engineering guardrails and inclusive design requirements.
- [Implementation plan](docs/IMPLEMENTATION-PLAN.md) — milestones, task order, and definition of ready.
- [Test plan](docs/TEST-PLAN.md) — unit, integration, UI, PWA, performance, and accessibility checks.

### AI-assisted development

- [Project agent guidance](AGENTS.md) — repository-wide instructions for coding agents.
- [Random Cook Kiro skill](.kiro/skills/random-cook-pwa/SKILL.md) — reusable workflow and project rules for Kiro.

## MVP boundary

The MVP is intentionally local-first and account-free:

- Personal cookbook management
- Ingredients and ordered recipe steps
- Fair random draw with filters and repeat avoidance
- Cooking mode and completion history
- XP, levels, daily streak, and starter achievements
- Installable and useful offline
- Data export/import for backup

Cloud accounts, social sharing, AI recipe generation, grocery delivery, nutrition advice, and public recipe discovery are later phases.

## Recommended implementation stack

- **App:** React + TypeScript + Vite
- **Routing:** React Router
- **Client state:** Zustand or reducer-based feature stores
- **Persistent local data:** IndexedDB through Dexie
- **Validation:** Zod
- **Forms:** React Hook Form
- **PWA:** `vite-plugin-pwa` with Workbox
- **Styling:** CSS variables + CSS Modules, or Tailwind CSS with design tokens
- **Testing:** Vitest, Testing Library, Playwright, and axe-core
- **Optional cloud sync later:** Supabase/PostgreSQL behind a repository interface

Pin exact dependency versions when implementation begins.

## Product principles

1. **Decision first:** the Draw action must always be the clearest action.
2. **Personal food only:** the user controls what can be selected.
3. **Fair, explainable randomness:** filters and recent-history exclusions are visible.
4. **Playful, not manipulative:** no punishment, pay-to-win mechanics, or anxiety-inducing streaks.
5. **Offline by default:** core actions work without an account or connection.
6. **Fast data entry:** adding a basic dish takes under one minute; details can be added later.
7. **Accessible motion:** every animation respects reduced-motion preferences.

## Suggested first implementation prompt

From this directory, ask Kiro:

> Use the `random-cook-pwa` skill. Read README.md and docs/IMPLEMENTATION-PLAN.md, then implement Milestone 0 and Milestone 1 only. Run the required validation and stop after reporting acceptance-criteria evidence.

## Key decisions to confirm before coding

Defaults are already specified so development can start. Change these only if the product direction differs:

- App language starts in English, with strings structured for future Bahasa Melayu localization.
- One local profile per device in MVP.
- Photos are optional and stored locally.
- Coins are cosmetic only; XP and badges provide the main progression.
- A reroll is always allowed and never costs money.

## License and content note

The supplied Dribbble shot is a directional reference only. Create an original visual system; do not copy its illustrations, branding, exact layouts, or proprietary assets.
