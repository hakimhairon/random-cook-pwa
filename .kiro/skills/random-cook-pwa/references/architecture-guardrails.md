# Architecture Guardrails Reference

Load this reference for implementation, refactoring, data, or dependency decisions.

## Target stack

- React + strict TypeScript + Vite
- React Router
- Dexie/IndexedDB
- Zod runtime validation
- React Hook Form for dynamic forms
- Zustand or equivalent only for transient/app state
- `vite-plugin-pwa`/Workbox
- Vitest + Testing Library + Playwright + axe-core

Inspect the current repository before assuming these packages exist. Pin exact versions when adding dependencies.

## Layer boundaries

```text
routes/components → application use cases → domain policies → repository interfaces
                                                       ↘ infrastructure adapters
```

- Domain imports no React, Dexie, service-worker, or browser global.
- Application logic receives repositories, clock, ID generator, and random source.
- UI never performs raw IndexedDB operations.
- Persistent entities are not duplicated into a global store as a second truth.
- Browser APIs are wrapped in feature-detected adapters.

## Required ports

```ts
interface Clock {
  now(): Date;
  localDate(): string;
  localIsoWeek(): string;
}

interface RandomSource {
  nextFloat(): number;
}

interface IdGenerator {
  create(): string;
}
```

Use cryptographic browser randomness in production and deterministic seeded/sequence sources in tests.

## Transaction boundaries

One transaction for:

- Complete session + reward events + streak + achievements
- Replace-all import
- Multi-store migration
- Referential image cleanup when practical

UI feedback runs after successful commit.

## Data and migrations

- Runtime-validate storage and import boundaries.
- Keep database and export schema versions separate.
- Test every migration from a realistic previous-version fixture.
- Never silently clear data after upgrade failure.
- Immutable cooking snapshots do not receive cosmetic source-dish migrations unless compatibility requires it.

## PWA boundaries

- Precache the versioned app shell, not user data.
- User photos remain in IndexedDB.
- Save/resolve dirty form state before activating an update.
- Keep navigation fallback compatible with deep links.
- Service-worker network status is not authoritative; operations handle failures.
- Feature-detect install, wake lock, share, haptics, and file APIs.

## Performance

- Initial compressed JS target ≤200 KB; review above 300 KB.
- Initial compressed CSS target ≤50 KB.
- App-shell precache target ≤2 MB.
- Lazy-load Progress, edit/data-management, and non-critical galleries.
- Draw domain calculation target ≤100 ms at 5,000 dishes.
- Virtualize or paginate large cookbook/history views.

## Dependency guardrail

Before adding a package:

1. Confirm the feature cannot be cleanly provided by platform/current stack.
2. Check maintenance, license, bundle cost, and security posture.
3. Pin an exact version.
4. Add focused tests around the integration.
5. Document architecture impact when material.

## Error model

Use typed errors or explicit outcome unions. Do not throw for a valid empty draw pool. Map technical errors to user-safe messages at application/view-model boundaries. Do not show stack traces or include recipe content in remote telemetry.
