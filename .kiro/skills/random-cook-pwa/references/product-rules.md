# Product Rules Reference

Load this reference for draw, cooking, history, or gamification work.

## Core loop

```text
Add dishes → Build eligible pool → Draw → Accept → Cook → Complete → Reward
```

## Draw invariants

1. Start with active dishes only.
2. Apply all explicit filters; never silently relax them.
3. Exclude active cooldowns.
4. Exclude the last accepted dish when another eligible dish exists.
5. Apply configured recent-cook exclusion.
6. If recent exclusion empties the pool, restore least-recent candidates and explain the relaxation.
7. Calculate positive weights from the documented policy.
8. Select through an injected random source.
9. Persist the resolved event before result actions.
10. Presentation animation never affects the selected dish.

Reroll is free. Skip today is reversible and lasts until the next local date.

## Filter semantics

- Different filter groups combine with AND.
- Multiple selected values within meal type, difficulty, cuisine, or tags should use documented matching semantics and tests; default design intent is OR within one group.
- Maximum duration excludes dishes with unknown duration in MVP.
- Archived/cooldown status is not a user-relaxable explicit filter in the draw arena.

## Cooking invariants

- Accepting creates one active session with an immutable dish snapshot.
- One active session per local profile in MVP.
- Checks and step progress persist immediately.
- Complete and abandon transition only from active.
- Completion writes session state and reward ledger in one transaction.
- Retrying completion returns the existing reward summary.
- Editing/deleting source dishes never rewrites history snapshots.

## Progression invariants

- XP is an append-only event ledger with unique `sourceKey`.
- Derived total/level can be rebuilt from events.
- Achievements unlock once per stable code.
- Daily and weekly rewards use stable local period keys.
- Multiple meals in one local day increase a daily streak only once.
- Rest Day Tokens bridge one missed day according to the gamification spec.
- No action subtracts earned XP for rerolls, abandonment, inactivity, or deletion.
- Coins are cosmetic and never affect draw odds.

## Data invariants

- UUID entity IDs.
- ISO UTC timestamps; local date/week keys only where period logic needs them.
- Ingredient and recipe step order is explicit and normalized.
- Imports validate completely before mutation.
- Replace/import and multi-record completion are transactional.
- Recipe/user text is untrusted plain text.
- User images are IndexedDB data, not service-worker cache data.

## Empty and recovery behavior

- Fewer than two active dishes: guide user to add/select dishes.
- No explicit-filter matches: report constraints and proposed relaxations; do not throw a generic error.
- Image quota failure: preserve text and offer save without image.
- Migration failure: recovery/export route; never silent reset.
- Offline: core loop remains available.
