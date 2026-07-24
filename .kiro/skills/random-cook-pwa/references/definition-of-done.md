# Definition of Done Reference

Load this before declaring a feature or milestone complete.

## Feature completion checklist

- [ ] Requirement and user-story IDs are identified.
- [ ] Domain invariants are preserved or documented through an accepted change.
- [ ] Runtime validation covers external/persistence boundaries.
- [ ] Persistent behavior survives reload.
- [ ] Offline behavior is implemented or explicitly not applicable.
- [ ] Empty, loading, error, and recovery states exist.
- [ ] Keyboard and focus behavior works.
- [ ] Screen-reader semantics/announcements are present.
- [ ] Reduced-motion behavior exists.
- [ ] 320 px width and 200% zoom are usable.
- [ ] Light/dark themes remain legible.
- [ ] User copy is concise and non-shaming.
- [ ] Tests cover normal, boundary, and failure behavior.
- [ ] Relevant documentation and fixtures are updated.

## Minimum validation by feature

### Domain

- Targeted unit tests
- Boundary values
- Deterministic clock/random fixtures

### Draw

- All explicit filters
- Immediate repeat and recent-history fallback
- Cooldown
- Weighted boundary values
- Seeded deterministic result
- Repeated assertion that selected dish belongs to eligible pool
- Empty-pool explanation

### Persistence/schema

- Repository integration test
- Close/reopen persistence
- Transaction rollback
- Migration from realistic previous fixture
- No silent reset path

### Cooking/rewards

- Immutable snapshot
- Active-session conflict
- Progress reload
- Concurrent/retried completion
- One session, one completion event, one streak-day change

### Gamification

- XP threshold boundaries
- Unique source-key dedupe
- Achievement once
- Daily/weekly period dedupe
- Streak timezone/date boundaries
- Reduced-motion/non-blocking celebration

### UI

- Testing Library interaction
- Keyboard and focus restoration
- axe automated check where available
- Empty/error/offline state
- Long content and no-photo state
- Mobile and desktop viewport

### Import/export

- Current round trip
- Old supported version migration
- Future version rejection
- Malformed/oversized/no-mutation
- Duplicate/referential conflicts
- Injected transaction failure rollback

### PWA

- Production build
- Manifest/icon resolution
- Deep-link reload
- Offline core loop
- Waiting-worker update
- No reload loop or lost dirty draft
- Cache cleanup

## Standard project checks

Discover actual script names from repository configuration. Typical categories are:

```text
typecheck
lint
unit/component tests
E2E tests
production build
bundle/PWA audit
```

Do not claim a check passed unless its output was observed in the current work session.

## Release blockers

Do not declare complete with:

- Data loss or silent database reset
- Ineligible dish selection
- Duplicate completion/progression rewards
- Script execution from user/import content
- Invalid import mutating live data
- Broken offline P0 flow
- Keyboard-inaccessible P0 action
- Serious automated accessibility violation
- Uncontrolled animation when reduced motion is enabled
- Exposed secret or unintended user-data transmission

## Completion report format

1. **Result:** one-sentence outcome.
2. **Requirements:** IDs satisfied.
3. **Files:** modified/created paths.
4. **Validation:** exact commands/checks and outcomes.
5. **Limitations:** anything not run, manually pending, or deferred.
