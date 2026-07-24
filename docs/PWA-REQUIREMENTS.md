# PWA Requirements — Random Cook

## 1. PWA objective

Random Cook must feel dependable at the moment a user is hungry, including with poor or no connectivity. The installed app should open quickly, preserve local recipes, and support the full add → draw → cook → complete loop offline.

## 2. Installability

Provide a valid web app manifest with:

```json
{
  "name": "Random Cook — CookQuest",
  "short_name": "Random Cook",
  "description": "Draw what to cook from your personal recipe collection.",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "orientation": "any",
  "theme_color": "#6C4DFF",
  "background_color": "#10101A",
  "categories": ["food", "lifestyle", "utilities"]
}
```

Final manifest also requires:

- 192×192 and 512×512 PNG icons
- Maskable 512×512 icon with safe-zone review
- Apple touch icon
- At least one wide and one narrow screenshot when platform support is targeted
- Stable app ID/start URL behavior
- Icons that remain understandable without text

Use original artwork; do not reuse assets from the Dribbble reference.

## 3. Installation UX

- Do not show an install prompt on first page load.
- Offer install after a meaningful action such as adding the second dish or completing the first draw.
- Capture the install event only where supported.
- Keep a visible “Install app” entry in Settings when installable.
- For iOS/iPadOS, show concise manual Add to Home Screen instructions only after the user asks.
- Hide install UI when already running in standalone mode.
- Dismissal is respected for at least 14 days unless requested from Settings.

## 4. Offline capability matrix

| Capability | First visit online required | Offline after app shell cached |
|---|---:|---:|
| Open app shell | Yes | Yes |
| View/add/edit dishes | No after initial app load | Yes |
| Store local images | No | Yes |
| Draw and filter | No | Yes |
| Start/resume/complete cooking | No | Yes |
| View history/progress | No | Yes |
| Export local JSON | No | Yes |
| Import local JSON | No | Yes |
| Optional cloud sync | Yes | Queue/retry only, post-MVP |
| External recipe import | Yes | No, post-MVP |

A network status banner is advisory. Actual operation errors determine whether a feature failed.

## 5. Service-worker strategy

### Precache

Precache revisioned build output needed for the app shell:

- Main HTML navigation fallback
- JavaScript and CSS chunks required for Home and Draw
- Local fonts needed for initial render
- Essential icons and small UI artwork
- Offline fallback asset

Do not precache:

- User photos
- Export files
- Entire lazy route bundles without budget review
- Third-party analytics scripts

### Runtime caching

| Resource | Strategy | Notes |
|---|---|---|
| Same-origin navigation | Network-first with short timeout, cached shell fallback | Prevent stale HTML from mismatching assets |
| Revisioned JS/CSS | Cache-first | Build-hashed and immutable |
| Local static images | Stale-while-revalidate | Versioned application assets only |
| User recipe images | IndexedDB, not Cache Storage | Managed with data lifecycle |
| Third-party fonts | Prefer self-hosted | If used, cache with bounded expiry |
| Optional API GETs | Network-first or stale-while-revalidate per data semantics | Post-MVP |
| API mutations | Direct application queue with idempotency, not opaque service-worker magic | Post-MVP |

## 6. Update lifecycle

- Detect when a new service worker is waiting.
- Show a non-blocking message: “A new version is ready.”
- Actions: Update now, Later.
- “Update now” activates the new worker and reloads only after pending form changes are saved.
- Do not force repeated reload loops.
- Store the dismissed update version so the message does not immediately reappear.
- If a schema migration is needed, run it after the application loads and before normal routes access data.
- Keep a recovery route in the app shell.

## 7. Offline and failure UI

### Offline banner

- Small, persistent, non-modal.
- Text: “Offline — your cookbook and draws still work.”
- Avoid using red; offline is an operating mode, not necessarily an error.

### Unavailable network-only feature

- Explain why it needs connectivity.
- Preserve entered data.
- Offer retry.
- Do not disable unrelated local features.

### Storage quota

- Catch quota errors on image and import writes.
- Preserve text data if image storage fails.
- Show current approximate usage where supported.
- Offer image cleanup or text-only backup before destructive reset.

## 8. Background and platform enhancements

These are enhancements, not MVP blockers:

- Screen Wake Lock in cooking mode
- Web Share for non-sensitive dish summaries
- File Handling for backup import where supported
- Shortcuts for Draw, Add dish, and Resume cooking
- Badge API only if it conveys an active quest without pressure

Every enhancement requires feature detection and a functional fallback.

Suggested manifest shortcuts:

```json
[
  { "name": "Draw a meal", "short_name": "Draw", "url": "/draw" },
  { "name": "Add a dish", "short_name": "Add dish", "url": "/cookbook/new" },
  { "name": "Resume cooking", "short_name": "Resume", "url": "/?resume=1" }
]
```

## 9. Performance requirements

### Budgets

- Initial compressed JS target: ≤200 KB; review required above 300 KB.
- Initial compressed CSS target: ≤50 KB.
- App icon/manifest assets: ≤500 KB combined where practical.
- App-shell precache target: ≤2 MB excluding optional fonts.
- User images are compressed before persistence.

### User-centric targets

On a representative mid-range mobile device and production build:

- LCP: ≤2.5 seconds at 75th percentile target
- INP: ≤200 ms target
- CLS: ≤0.1
- Cached app usable: ≤1 second target
- Draw calculation: ≤100 ms for 5,000 dishes

Do not delay draw results to simulate computation; presentation animation is separate and skippable.

## 10. Security requirements specific to PWA

- Serve production over HTTPS.
- Service worker scope is no broader than the app.
- Never cache authenticated API responses indiscriminately if cloud sync is added.
- Use versioned import validation; never execute imported content.
- User-provided rich text is not required in MVP; render recipe content as text.
- Apply a restrictive Content Security Policy compatible with the chosen build.
- Do not register multiple competing service workers.

## 11. Validation checklist

### Automated

- Production build succeeds.
- Manifest parses and icon paths resolve.
- Service worker registers only in production-like mode.
- All precache URLs resolve.
- Offline reload serves the app shell.
- Deep link `/cookbook/:id` reloads through navigation fallback.
- Old cache versions are cleaned.
- Update flow activates exactly once.

### Manual browser checks

- Chromium desktop install and standalone launch
- Android install/launch if available
- iOS Safari Add to Home Screen and standalone launch
- Airplane-mode add/edit/draw/cook/complete/reload
- App update while a dish form has unsaved changes
- Storage quota/error simulation
- Reduced-motion mode
- 320 px viewport and landscape cooking mode

## 12. PWA acceptance scenario

```gherkin
Given I have installed Random Cook and added three dishes
And I have opened the app once while online
When I enable airplane mode
And close and reopen the installed app
Then the Home screen loads
And I can draw an eligible dish
And accept and complete the cooking quest
And after another close and reopen my history and XP remain
```
