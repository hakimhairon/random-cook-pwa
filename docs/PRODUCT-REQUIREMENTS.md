# Product Requirements — Random Cook PWA

## 1. Document control

| Field | Value |
|---|---|
| Product | Random Cook (experience name: CookQuest) |
| Version | 1.0 |
| Product stage | MVP specification |
| Platform | Mobile-first PWA; responsive desktop support |
| Data strategy | Local-first, account-free MVP |
| Primary user | A person choosing and cooking meals for themselves or their household |

## 2. Problem statement

People repeatedly spend time and energy deciding what to eat even when they already know several dishes they can cook. Generic recipe apps increase choice instead of reducing it. Random Cook solves this by drawing from the user’s own trusted menu, explaining why a dish was eligible, and turning the selected meal into a lightweight quest.

## 3. Product objective

Enable a returning user to open the app, draw an eligible dish, and accept a cooking decision in **10 seconds or less**, while maintaining enough recipe detail to begin cooking immediately.

### 3.1 Success measures

| Metric | MVP target |
|---|---:|
| Median time from app open to accepted result | ≤ 10 seconds |
| Users who complete onboarding and add ≥ 3 dishes | ≥ 70% in usability testing |
| Draws that produce at least one eligible result | ≥ 98% after onboarding |
| Accepted result without more than 2 rerolls | ≥ 60% |
| Core offline flows passing | 100% |
| Lighthouse PWA installability checks | Pass |
| Serious accessibility violations | 0 |

Analytics must be opt-in if introduced. MVP may calculate these only during local testing.

## 4. Personas and jobs

### P1 — Tired decision maker

- Has a familiar set of meals.
- Wants the app to decide quickly.
- Needs an easy reroll when the result is impractical.

**Job:** “When I am hungry and indecisive, choose something realistic from food I actually cook.”

### P2 — Home-cook organizer

- Wants ingredients and recipe steps in one place.
- Adjusts portions and notes while cooking.
- Values history and favorites.

**Job:** “Help me preserve my own recipes and make them immediately actionable.”

### P3 — Playful progress seeker

- Responds to levels, collections, streaks, and celebratory feedback.
- Does not want punishment for taking a break.

**Job:** “Make routine home cooking feel like visible progress.”

## 5. Scope and priorities

### 5.1 P0 — MVP

- First-run onboarding and starter dishes
- Add, view, edit, archive, restore, and delete a dish
- Ingredients with amount, unit, and optional notes
- Ordered recipe steps
- Tags: meal type, cuisine, dietary labels, and custom tags
- Draw from active eligible dishes
- Filters: meal type, maximum duration, difficulty, cuisine, favorites, and tags
- Recent-repeat avoidance and temporary cooldown
- Result reveal, accept, reroll, and skip actions
- Guided cooking mode
- Mark cooked and write history
- XP, levels, daily cooking streak, and starter achievements
- Offline operation and installability
- Export and import all local data
- Settings for motion, sound, haptics, and draw behavior

### 5.2 P1 — Post-MVP

- Pantry inventory and “I have these ingredients” filter
- Weekly meal plan
- Household profiles and shared cookbook
- Optional cloud backup and multi-device sync
- Additional challenge types and cosmetic unlocks
- Bahasa Melayu localization
- Ingredient checklist grouped by recipe

### 5.3 P2 — Future exploration

- Recipe import from a URL with explicit confirmation
- Camera/OCR ingredient capture
- AI-assisted recipe formatting or substitutions
- Public recipe discovery
- Nutrition estimates from a verified provider
- Grocery list integrations

### 5.4 Explicitly out of scope for MVP

- Medical or dietary advice
- Calorie diagnosis or health recommendations
- Paid loot boxes, pay-to-win, or real-money game currency
- Social feeds, public comments, or follower systems
- Background location, contacts access, or advertising identifiers

## 6. Functional requirements

Priority meanings: **Must**, **Should**, **Could**.

### 6.1 Onboarding

| ID | Requirement | Priority |
|---|---|---|
| FR-ONB-001 | Explain the three-step loop: Add dishes → Draw → Cook and earn progress. | Must |
| FR-ONB-002 | Let the user choose an empty cookbook or add selected starter dishes. | Must |
| FR-ONB-003 | Require at least two active dishes before enabling a meaningful draw; recommend five. | Must |
| FR-ONB-004 | Ask for optional display name and preference defaults; no account required. | Should |
| FR-ONB-005 | Allow onboarding to be reopened from Settings. | Should |

### 6.2 Dish and recipe management

| ID | Requirement | Priority |
|---|---|---|
| FR-DISH-001 | Create a dish with name as the only mandatory content field. | Must |
| FR-DISH-002 | Support optional description, image, servings, duration, difficulty, cuisine, meal types, dietary labels, and custom tags. | Must |
| FR-DISH-003 | Add, edit, reorder, check, and remove ingredients. | Must |
| FR-DISH-004 | Each ingredient supports name, amount, unit, preparation note, and optional flag. | Must |
| FR-DISH-005 | Add, edit, reorder, and remove recipe steps. | Must |
| FR-DISH-006 | Each step supports instruction, optional duration, and optional tip. | Must |
| FR-DISH-007 | Autosave a local draft without overwriting the last valid dish until validation succeeds. | Must |
| FR-DISH-008 | Archive a dish so it is excluded from draws but preserved in history. | Must |
| FR-DISH-009 | Confirm permanent deletion and explain history behavior. | Must |
| FR-DISH-010 | Duplicate a dish as a new editable copy. | Should |
| FR-DISH-011 | Search and sort cookbook by name, recency, frequency, duration, and favorite. | Must |
| FR-DISH-012 | Use image compression and enforce an implementation-defined local size limit. | Should |

### 6.3 Random draw

| ID | Requirement | Priority |
|---|---|---|
| FR-DRW-001 | Draw only active dishes that satisfy all enabled filters. | Must |
| FR-DRW-002 | Exclude dishes in cooldown and, when possible, recently cooked dishes. | Must |
| FR-DRW-003 | Show the number of eligible dishes before the draw. | Must |
| FR-DRW-004 | Animate the draw for 800–1800 ms by default, with an instant reduced-motion version. | Must |
| FR-DRW-005 | Reveal one result with reason chips such as “Dinner,” “≤30 min,” and “Not cooked recently.” | Must |
| FR-DRW-006 | Allow Accept quest, Reroll, View recipe, and Skip for today. | Must |
| FR-DRW-007 | Reroll must be free and clearly available. | Must |
| FR-DRW-008 | If no dishes qualify, explain which constraints caused the empty pool and offer one-tap relaxation. | Must |
| FR-DRW-009 | Preserve the chosen filters until changed or reset. | Should |
| FR-DRW-010 | Support an optional “surprise me” mode that ignores non-safety preference filters after confirmation. | Could |

### 6.4 Selection fairness rules

The randomizer must be deterministic under a seeded test RNG and unpredictable enough for normal use through `crypto.getRandomValues` or an injected equivalent.

1. Start with active, non-deleted dishes.
2. Apply explicit user filters.
3. Remove dishes with `cooldownUntil > now`.
4. If at least two candidates remain, remove the last accepted result from the immediate next draw.
5. Apply recent-cook exclusion using the configured history window (default: last 3 completed dishes). If this empties the pool, restore the least recently cooked excluded candidates.
6. Apply weights:
   - Base weight: `1.0`
   - Favorite boost when enabled: configurable, default `1.25`
   - Never-cooked boost: `1.20`
   - Frequently rerolled penalty: floor `0.60`, recover over time
7. Select with weighted random sampling.
8. Persist a draw event containing filters, eligible dish IDs, selected dish ID, timestamp, and action taken.

The UI must never claim cryptographic fairness. It should say “balanced random draw” and provide an explanation in Settings.

### 6.5 Result and cooking quest

| ID | Requirement | Priority |
|---|---|---|
| FR-QST-001 | Accepting a result creates one active cooking session from a snapshot of the recipe. | Must |
| FR-QST-002 | Only one active session is required in MVP; starting another prompts to finish or abandon the current session. | Must |
| FR-QST-003 | Cooking mode presents ingredients and ordered steps with large touch targets. | Must |
| FR-QST-004 | Ingredient checks and completed steps persist immediately. | Must |
| FR-QST-005 | Support screen-wake-lock when available and release it on exit. | Should |
| FR-QST-006 | Allow finishing, abandoning, or returning to the active quest. | Must |
| FR-QST-007 | Completion records duration, servings, optional rating, and optional note. | Must |
| FR-QST-008 | Completion awards progression exactly once per cooking session. | Must |

### 6.6 History and insights

| ID | Requirement | Priority |
|---|---|---|
| FR-HIS-001 | Show completed meals newest first. | Must |
| FR-HIS-002 | Show dish frequency and last-cooked date. | Must |
| FR-HIS-003 | Permit editing a completion note/rating without awarding XP again. | Must |
| FR-HIS-004 | Show lightweight local insights: meals cooked, unique dishes, current streak, and favorite cuisine. | Should |

### 6.7 Gamification

| ID | Requirement | Priority |
|---|---|---|
| FR-GAM-001 | Award XP for non-repeatable meaningful actions according to [GAMIFICATION-SYSTEM.md](GAMIFICATION-SYSTEM.md). | Must |
| FR-GAM-002 | Show current level and progress to next level. | Must |
| FR-GAM-003 | Track a forgiving daily cooking streak with one grace token earned through activity. | Must |
| FR-GAM-004 | Unlock achievements idempotently. | Must |
| FR-GAM-005 | Celebrate completion without blocking the next action for more than 2 seconds. | Must |
| FR-GAM-006 | Allow sound, haptics, confetti, and motion to be disabled independently. | Must |
| FR-GAM-007 | Do not subtract XP or shame users for breaks, abandoned sessions, or rerolls. | Must |

### 6.8 Backup and settings

| ID | Requirement | Priority |
|---|---|---|
| FR-DAT-001 | Export dishes, settings, history, and progression as versioned JSON. | Must |
| FR-DAT-002 | Validate imports before writing and show a summary of additions, changes, and conflicts. | Must |
| FR-DAT-003 | Offer replace-all and merge modes with explicit confirmation. | Must |
| FR-DAT-004 | Never include cached app assets in exports. | Must |
| FR-SET-001 | Configure recent-history window, favorite weighting, default filters, sound, haptics, motion, and theme. | Must |
| FR-SET-002 | Reset progression separately from deleting cookbook data. | Should |
| FR-SET-003 | Provide a destructive “Delete all local data” action with typed confirmation. | Must |

## 7. Business rules

- Dish names are required, trimmed, and 1–100 characters.
- Duplicate names are allowed but the UI warns and displays differentiating metadata.
- A draw result is not a completed meal until the cooking session is finished.
- Rerolls never remove or penalize dishes permanently.
- “Skip today” sets a local cooldown until the next local calendar day; it can be undone.
- Recipe snapshots prevent later edits from rewriting completed history.
- XP events and achievement unlocks require unique event IDs.
- Date boundaries use the user’s current local timezone; stored timestamps use ISO 8601 UTC.
- Archived dishes remain readable from historical records.
- Export schema version is independent from app version.

## 8. Non-functional requirements

### Performance

- App shell interactive target: ≤ 2.5 seconds on a mid-range mobile device after first load.
- Returning cached load target: ≤ 1 second.
- Draw calculation target: ≤ 100 ms for 5,000 local dishes, excluding presentation animation.
- Cookbook scrolling remains responsive for 1,000 dishes through pagination or virtualization.
- Avoid JavaScript bundles that exceed the documented performance budget in [PWA-REQUIREMENTS.md](PWA-REQUIREMENTS.md).

### Reliability

- Core create/edit/draw/cook/history flows work offline.
- Writes are transactional where multiple records must remain consistent.
- Interrupted imports do not leave a partially replaced dataset.
- Failed image persistence does not discard recipe text.

### Compatibility

- Current and previous major versions of Chrome, Safari, Edge, and Firefox where PWA capabilities permit.
- Install flow supports Chromium install prompts and documented manual iOS Add to Home Screen guidance.
- Layout supports 320 px width through large desktop.

### Accessibility and privacy

See [SECURITY-PRIVACY-ACCESSIBILITY.md](SECURITY-PRIVACY-ACCESSIBILITY.md). WCAG 2.2 AA is the target.

## 9. Required app states

Every major feature must specify and implement:

- First-use/empty state
- Loading state only when work is actually asynchronous
- Success state
- Recoverable error state
- Offline state
- No eligible draw results
- Corrupted or incompatible import
- Storage quota warning
- Reduced-motion rendering

## 10. Release acceptance

MVP is releasable only when:

1. All Must requirements have automated or documented manual evidence.
2. A new user can install, add three dishes, draw, cook, complete, close, reopen offline, and see preserved progress.
3. An exported backup can restore into a clean profile without losing recipe order or history.
4. No duplicate XP can be produced by refreshing or repeating completion.
5. Service-worker update behavior does not trap users on a broken mixed version.
6. Keyboard-only and screen-reader smoke tests pass for all primary flows.
7. No serious axe-core violations or high-severity security findings remain.
