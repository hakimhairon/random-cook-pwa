# Test Plan — Random Cook PWA

## 1. Objectives

Validate that Random Cook:

- Never selects an ineligible dish.
- Preserves user recipes and progress across reloads, offline sessions, updates, and imports.
- Awards progression exactly once.
- Remains usable with keyboard, assistive technology, reduced motion, small screens, and large text.
- Installs and operates as a PWA on supported platforms.

## 2. Test layers

| Layer | Tools | Focus |
|---|---|---|
| Static | TypeScript, ESLint | Types, unsafe patterns, dead imports |
| Domain unit | Vitest | Draw policies, XP, levels, streaks, achievements, validation |
| Data integration | Vitest + fake IndexedDB/real browser | Repositories, transactions, migrations, import |
| Component | Testing Library + axe | Forms, filters, focus, announcements, states |
| E2E | Playwright | User journeys, persistence, offline, service-worker update |
| Manual | Real browsers/devices/AT | Installation, VoiceOver, haptics, platform UX |
| Performance | Lighthouse/Playwright tracing/build analysis | Web vitals, budgets, large collections |

## 3. Unit test inventory

### Dish validation

- Trim required names.
- Reject empty and overlong names.
- Permit incomplete recipes but label completeness correctly.
- Normalize ordered ingredient/step positions.
- Reject invalid servings/duration/rating boundaries.
- Normalize tags for matching while preserving display text.
- Duplicating creates new dish and nested row IDs.

### Draw eligibility

- Archived dishes excluded.
- Cooldown dishes excluded.
- Every explicit filter composes with logical AND across filter groups.
- Multi-value choices inside a group follow documented OR/AND semantics; define tests before implementation.
- Unknown duration excluded from maximum-duration filter.
- Favorite-only works.
- Recent exclusions do not override explicit filters.
- Immediate repeat excluded only when alternative exists.
- Empty outcome contains useful failure counts and relaxation options.

### Weighted selection

For candidates with cumulative weights:

- Random value 0 selects first positive interval.
- Value approaching 1 selects last positive interval.
- One candidate always selects it.
- Invalid negative/NaN/infinite weights are rejected.
- All-zero weights fall back to equal weights or fail according to the chosen explicit policy.
- Never-cooked and favorite multipliers match policy.
- Reroll penalty never drops below floor.
- Injected sequence is deterministic.

Distribution smoke tests:

- 100,000 equal-weight draws remain within a documented tolerance.
- 1:3 weights approximate expected proportions within tolerance.
- Mark these diagnostic and use deterministic seeds to avoid flaky tests.

### Cooking

- Accept creates exact immutable snapshot.
- Recipe edits do not mutate snapshots.
- Ingredient/step toggles are idempotent.
- Only one active session allowed by use case.
- Completion transition valid only from active.
- Abandon transition valid only from active.
- Concurrent/repeated completion returns existing reward summary.

### Progression

- Every threshold boundary: one XP below, exact, one above.
- Levels above 20 follow formula.
- Source keys deduplicate.
- Completion reward and unique-dish bonus calculate correctly.
- Daily caps apply to dish creation and quest acceptance.
- Achievement evaluates false→true once.
- Deleting a dish does not remove XP.
- Progression reset baseline behavior is deterministic.

### Streak and period logic

Fixtures include:

- Two completions same local day.
- Consecutive local days.
- One skipped day with/without token.
- More than one skipped day.
- Month/year boundary.
- Leap day.
- Timezone positive/negative offsets.
- Daylight-saving boundary for representative zone if date library supports it.
- Device clock moving backward must not duplicate period rewards.

### Import/export

- Current schema round-trip.
- Old supported export migration.
- Unknown future schema rejected.
- Malformed JSON rejected.
- Missing collections/defaultable fields.
- Invalid nested ingredient/step rejected or reported.
- Duplicate IDs and source keys handled.
- Broken references reported.
- Oversized file rejected before mutation.
- Script/HTML strings remain inert text.
- Replace rolls back on injected write failure.
- Merge conflict summary matches applied result.

## 4. Repository and migration tests

- New database creates all stores/indexes.
- CRUD survives database close/reopen.
- Compound and multi-entry indexes return expected records.
- Complete-session transaction is all-or-nothing.
- Delete image retains blobs still referenced by snapshots.
- Each migration runs from previous version fixture.
- Upgrade failure preserves recoverable data and opens documented recovery behavior.
- Migration tests use realistic collections, not only empty databases.

## 5. Component tests

### Dish form

- Labels and descriptions connected.
- Add/remove/reorder ingredient and step.
- Validation summary and field focus.
- Draft save indicator and recovery prompt.
- Long names, instructions, and validation messages.
- Keyboard reorder preserves focus.
- Image failure retains text.

### Draw arena

- Eligible count and filter chips.
- Draw disabled with explanation when appropriate.
- Result focus/announcement.
- Reroll and skip state.
- Empty-pool suggestions.
- Full and reduced-motion state machines produce same domain result.

### Cooking mode

- Checkbox and step state.
- Previous/next boundaries.
- Resume after remount.
- Incomplete-step completion confirmation.
- Wake-lock unsupported/failure state.
- 200% text and narrow viewport structure.

### Progress and feedback

- Level progress semantics.
- Achievement locked/unlocked text.
- Celebration queue and immediate dismiss.
- Sound/motion toggles respected.
- Charts/path have equivalent textual totals.

### Common UI

- Dialog initial focus, trap, Escape, and focus return.
- Bottom/desktop navigation current state.
- Offline and update banners.
- Error boundary recovery.
- Toast timing and live-region behavior.

## 6. E2E journeys

### E2E-01 — First cook

1. Clear site data.
2. Complete onboarding with starters.
3. Add a personal complete dish.
4. Filter and draw.
5. Reroll once.
6. Accept.
7. Check ingredients and steps.
8. Complete and rate.
9. Verify history and progression.
10. Reload and verify persistence.

### E2E-02 — Offline installed-equivalent loop

1. Load production build online.
2. Seed three dishes.
3. Wait for service-worker readiness.
4. Set browser context offline.
5. Reload deep link.
6. Edit dish, draw, cook, complete.
7. Close/reopen context offline.
8. Verify all changes.

### E2E-03 — No eligible result

1. Seed dishes that fail different constraints.
2. Apply impossible combination.
3. Verify no selection.
4. Choose suggested relaxation.
5. Verify eligible count and successful result.

### E2E-04 — Idempotent completion

1. Create active session.
2. Trigger two completion requests/use-case calls closely.
3. Reload.
4. Verify one completed record, one reward source key, one streak update.

### E2E-05 — Backup restore

1. Create varied data with image, archived dish, history, achievement, settings.
2. Export.
3. Clear site data.
4. Import and preview.
5. Replace.
6. Verify record counts, order, image, IDs, snapshots, total XP, and settings.

### E2E-06 — Safe app update

1. Serve build A and load it.
2. Begin a dirty form.
3. Serve/register build B.
4. Accept update.
5. Verify draft resolution and single reload.
6. Verify build B and preserved data.

### E2E-07 — Keyboard flow

Run the first-cook journey with keyboard input only and assert focus landmarks at route/dialog transitions.

## 7. Accessibility testing

### Automated

Run axe against:

- Onboarding steps
- Home with/without active quest
- Empty and populated cookbook
- Dish add/edit errors
- Draw idle/result/empty
- Cooking ingredients/steps/completion dialog
- History detail
- Progress sections
- Settings, import preview, confirmation dialogs

Block serious and critical violations.

### Manual

- VoiceOver + Safari on macOS/iOS where available.
- Chromium with a screen reader on supported test environment.
- Keyboard only.
- 200% browser zoom.
- 320 px wide reflow.
- System reduced motion plus in-app override.
- Increased contrast/forced colors where supported.
- Dark and light modes.

Record date, browser/OS/AT versions, route, issue, and evidence.

## 8. PWA testing

- Manifest properties and icons.
- Maskable icon safe zone.
- Install prompt timing and dismissal persistence.
- Standalone detection.
- Navigation fallback on all routes.
- Offline shell and core loop.
- Cache cleanup.
- Waiting worker notification.
- No reload loop.
- No caching of backup downloads or user images in Cache Storage.
- Storage quota failure and text-only recovery.

## 9. Performance testing

Datasets:

- Small: 5 dishes, 5 history events.
- Normal: 50 dishes, 200 sessions.
- Large: 1,000 dishes, 5,000 sessions.
- Stress: 5,000 dishes for draw calculation.

Checks:

- Production bundle budget.
- Home/Draw lazy-loading boundaries.
- Cookbook scroll responsiveness.
- Search response under large dataset.
- Draw domain calculation ≤100 ms target at stress size.
- Cached app usable ≤1 second target on representative device.
- LCP/INP/CLS targets in [PWA-REQUIREMENTS.md](PWA-REQUIREMENTS.md).
- Image normalization memory use on a large phone photo.

## 10. Browser matrix

Minimum release checks:

| Platform | Browser | Core | Install/offline |
|---|---|---|---|
| macOS | Current Safari | Required | Required |
| macOS/Windows | Current Chrome | Required | Required |
| Windows | Current Edge | Required | Required |
| Desktop | Current Firefox | Required | Offline core; install varies |
| Android | Current Chrome | Required | Required when device available |
| iOS | Current Safari | Required | Add to Home Screen when device available |

Also smoke-test the previous major version where practical.

## 11. Test data and isolation

- Use factories with stable IDs and explicit clocks.
- Never depend on test execution order.
- Clear IndexedDB and Cache Storage between E2E tests unless persistence is the subject.
- Avoid real network services in MVP tests.
- Use deterministic random sources for assertions.
- Store golden export and migration fixtures under versioned test fixtures.
- Ensure recipe text fixtures include Unicode, emoji, apostrophes, long words, and right-to-left samples for robustness.

## 12. CI quality gates

On every change:

- Typecheck
- Lint
- Unit/data tests
- Component tests
- Production build

On main/release candidate:

- E2E core journeys
- Automated axe suite
- Offline/PWA suite against production server
- Bundle budget report
- Dependency/security review

## 13. Bug severity

| Severity | Definition | Release effect |
|---|---|---|
| Blocker | Data loss, script execution, app cannot load, core offline loop broken | Must fix |
| Critical | Ineligible draw, duplicate rewards, inaccessible P0 flow, import corruption | Must fix |
| Major | Important feature broken with workaround, serious layout/readability issue | Fix or explicit release decision |
| Minor | Cosmetic/non-blocking issue | May defer with record |

## 14. Release evidence checklist

- [ ] Requirement-to-test traceability complete
- [ ] All P0 E2E journeys pass
- [ ] Full offline journey passes
- [ ] Current export round-trip and oldest migration fixture pass
- [ ] No blocker/critical bugs open
- [ ] No serious/critical axe violations open
- [ ] Manual assistive-technology results recorded
- [ ] Bundle and web-vitals budgets reviewed
- [ ] Manifest/icons/update behavior checked
- [ ] Security/privacy copy present
- [ ] Recovery/backup path verified before destructive controls
