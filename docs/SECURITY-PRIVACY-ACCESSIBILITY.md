# Security, Privacy, and Accessibility — Random Cook

## 1. Scope

Random Cook is a personal cooking utility, not a medical, nutrition, or food-safety authority. MVP stores data locally and requires no account. This reduces exposure but does not remove the need for safe storage, import validation, and accessible interaction.

## 2. Privacy principles

1. Collect the minimum data required for personal cookbook features.
2. Keep recipe content, notes, photos, and history on the device by default.
3. No account, analytics, advertising ID, contacts, location, or background tracking in MVP.
4. Explain local persistence and backup responsibility during onboarding and Settings.
5. Treat cloud sync as a separate opt-in feature with a new privacy review.
6. Do not transmit project/user data to third-party AI services without explicit, informed action.

## 3. Local data inventory

| Data | Purpose | Default location | Sensitivity |
|---|---|---|---|
| Display name | Friendly greeting | IndexedDB | Low |
| Dishes, ingredients, recipes | Core functionality | IndexedDB | Personal |
| Dish photos | Recipe recognition | IndexedDB Blob | Personal |
| Draw history | Fairness and insights | IndexedDB | Personal behavior |
| Cooking history, ratings, notes | Progress and memory | IndexedDB | Personal behavior |
| XP, achievements, streak | Gamification | IndexedDB | Low/personal behavior |
| Settings | Preferences | IndexedDB | Low |
| Backup export | User-controlled portability | Downloaded file | Contains all above |

Backup UI must warn that exported files may include personal photos and notes.

## 4. Input and content safety

- Render recipe names, ingredients, steps, notes, tags, and import values as plain text.
- Do not use unsanitized `innerHTML`.
- Enforce length and collection limits at UI and validation layers.
- Reject malformed, unsupported, or oversized imports before mutation.
- Validate image MIME type by decoded content where practical, not filename alone.
- Re-encode uploaded images to remove unnecessary metadata when supported.
- Never execute scripts, HTML, SVG, or URLs from an import.
- If external URL import is added, protect against server-side request forgery at the backend and require user review before save.

Suggested safety limits:

| Item | Limit |
|---|---:|
| Dishes per local profile | 5,000 |
| Ingredients per dish | 200 |
| Steps per dish | 200 |
| Tags per dish | 30 |
| Note length | 2,000 characters |
| Import JSON | 50 MB before images; implementation may set lower mobile limit |
| Normalized image | 500 KB target, 2 MB hard maximum |

## 5. Web security baseline

Production should include:

- HTTPS only
- Content Security Policy with no unsafe inline script where feasible
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Content-Type-Options: nosniff`
- Frame protection through CSP `frame-ancestors 'none'` unless embedding is required
- Restrictive `Permissions-Policy` for camera, microphone, geolocation, and payment
- Dependency audit and lockfile review
- No secrets in client bundles
- Source maps deployed only according to the hosting/error-reporting policy

A local-first client cannot protect data from someone who has access to the unlocked browser profile. State this honestly; do not claim encryption at rest unless implemented and threat-modeled.

## 6. Backup/import security

### Export

- Include format and schema version.
- Generate locally.
- Offer text-only and include-images modes if image size is material.
- Show record and approximate file counts before download.
- Never upload as part of export.

### Import

1. Read as data only.
2. Enforce size limit before full processing where APIs allow.
3. Parse JSON safely.
4. Validate top-level format/version.
5. Validate every record.
6. Check duplicate IDs/source keys and references.
7. Present preview and conflict summary.
8. Require confirmation for replace mode.
9. Commit transactionally.
10. Keep the original file unchanged and report rejected records.

## 7. Future cloud-sync security

Before adding sync, require:

- Authentication and session threat model
- Per-user authorization enforced server-side
- Row-level access tests
- TLS in transit
- Secret management outside source control
- Export/delete account workflow
- Conflict and deletion semantics
- Abuse/rate controls
- Privacy notice and retention policy
- Data breach response ownership

Do not rely on hidden client identifiers as authorization.

## 8. Food and health disclaimers

- User-authored recipes may be incomplete or unsafe.
- The app does not verify allergens, cooking temperatures, nutrition, or substitutions.
- Dietary labels are user-entered organizational metadata, not guarantees.
- If timers are added, state that they are convenience tools and users remain responsible for safe cooking.
- Do not give medical nutrition advice.

Suggested Settings/About copy:

> Random Cook organizes recipes you choose. It does not verify allergens, nutrition, food safety, or cooking temperatures. Check ingredients and follow trusted food-safety guidance for your situation.

## 9. Accessibility target

Target **WCAG 2.2 AA** for all core flows.

### Perceivable

- Text and UI component contrast meet AA.
- Text remains usable at 200% zoom and reflows at 320 CSS px.
- User dish images have useful name-based alternatives where needed; decorative art has empty alt text.
- Instructions do not depend only on color, shape, sound, or position.
- Captions/transcripts are required if instructional media is introduced.

### Operable

- Every action is keyboard accessible.
- Focus order follows visual/logical order.
- Focus is visible and never fully obscured by sticky navigation.
- Touch targets are at least 44 × 44 CSS px for primary controls.
- Drag-and-drop ingredient/step reorder has Move up/Move down alternatives.
- No action requires a complex gesture; press-and-hold draw is optional only.
- Users can dismiss dialogs, celebrations, and sheets with keyboard controls.
- No flashing content over safety thresholds.

### Understandable

- Navigation labels remain consistent.
- Errors identify the field and how to fix it.
- Destructive actions explain consequences.
- Import previews distinguish add, update, skip, and delete.
- Gamification language avoids shame and false urgency.
- Randomizer rules are explained in plain language.

### Robust

- Prefer native semantic elements.
- Every input has a programmatic label.
- Custom controls expose name, role, value, state, and keyboard behavior.
- Route changes update title and move focus predictably.
- Live regions announce draw results, saved state, errors, XP, and timer completion without excessive interruption.

## 10. Motion, sound, and cognition

- Respect `prefers-reduced-motion` by default.
- Provide an in-app reduced-motion override.
- Reduced motion removes card flips, large translations, parallax, particles, and count-up effects.
- Functional transitions may use a short fade ≤150 ms.
- Sound is never the only feedback channel.
- Sound and haptics have independent toggles.
- Avoid countdown pressure and expiring-reward anxiety.
- Keep the draw flow one primary action per screen.
- Preserve form drafts across accidental navigation where practical.

## 11. Accessibility test matrix

| Area | Required checks |
|---|---|
| Onboarding | Keyboard, screen reader, zoom, skip optional fields |
| Dish editor | Labels, dynamic row announcements, reorder alternative, errors |
| Draw | Eligible count, reduced motion, result focus, empty-pool recovery |
| Cooking mode | Large text, landscape, checkbox state, next/previous, wake-lock fallback |
| Completion | Non-blocking celebration, live announcements, dismiss action |
| Progress | Text equivalents for paths/charts, not color-only |
| Settings/import | Confirmations, file errors, focus restoration |
| Navigation | Current state, safe-area spacing, landmark structure |

Use automated axe checks plus manual VoiceOver on Safari and at least one Chromium screen reader combination where available.

## 12. Security and accessibility release gates

Release is blocked by:

- Stored or reflected script execution from any user/import field
- Import mutation before validation/confirmation
- Silent destructive migration or data reset
- Missing keyboard access to a P0 action
- Serious axe-core violations in core routes
- Draw animation that cannot be reduced
- Critical information conveyed only by sound, color, or motion
- Secrets or private endpoints committed to the client repository
