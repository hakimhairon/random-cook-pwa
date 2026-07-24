# UX/UI Specification — Random Cook PWA

## 1. Experience statement

Random Cook should feel like opening a small cooking adventure, not configuring a database. The interface combines a fast utility layer with a visible progression layer:

- **Utility:** choose, read, cook, and record.
- **Game feel:** reveal, progress, collect, and celebrate.

The supplied [Dribbble gamification education app](https://dribbble.com/shots/16108018-Gamification-education-app) is directional inspiration only. Translate the broad ideas—bold rounded cards, visible progression, playful depth, reward moments, and friendly illustration—into an original cooking-specific design. Do not reproduce its layout, illustrations, iconography, or branded assets.

## 2. Information architecture

### Primary mobile navigation

Use a five-item bottom navigation:

1. **Home** — greeting, active quest, daily quest, recent activity, level.
2. **Cookbook** — dishes, search, filters, add/edit.
3. **Draw** — visually dominant center action; opens the draw arena.
4. **Progress** — level path, achievements, Flavor Atlas, history insights.
5. **Settings** — preferences, backup, installation, data controls.

The center Draw item may be elevated but must remain a semantically normal labelled button/link.

### Route map

```text
/
├── /draw
│   ├── /draw/result/:drawId
│   └── /cook/:sessionId
├── /cookbook
│   ├── /cookbook/new
│   ├── /cookbook/:dishId
│   └── /cookbook/:dishId/edit
├── /history
│   └── /history/:sessionId
├── /progress
│   ├── /progress/achievements
│   └── /progress/atlas
├── /settings
│   ├── /settings/draw
│   ├── /settings/appearance
│   └── /settings/data
└── /onboarding
```

Desktop uses a left rail or top navigation while preserving route semantics.

## 3. Core flows

### 3.1 First-run flow

1. Welcome: “Let dinner choose itself.”
2. Explain Add → Draw → Cook in three illustrated cards.
3. Choose:
   - Add my own first dish
   - Pick starter dishes
   - Explore demo mode
4. Select at least two starter dishes or add dishes.
5. Optional preferences: default meal type, max cooking time, motion, sound.
6. Show the Draw arena with a first-draw coach mark.

No account wall. “Skip for now” is available for optional fields.

### 3.2 Add dish flow

Use progressive disclosure so a useful dish can be saved quickly.

**Step 1 — Essentials**

- Dish name (required)
- Photo (optional)
- Quick metadata: duration, difficulty, meal type

**Step 2 — Ingredients**

- Fast row entry
- “Add another” remains reachable above keyboard
- Reorder handle and optional toggle

**Step 3 — Method**

- Ordered step cards
- Optional timer per step

**Step 4 — Details**

- Servings, cuisine, dietary labels, custom tags, notes

Actions: Save, Save and draw, Save draft, Cancel. Autosave status is visible but quiet.

### 3.3 Draw flow

1. Draw arena shows a covered dish/quest deck, current filters, and eligible count.
2. User presses and holds or taps **Draw my meal**. Tap is always sufficient.
3. Presentation animation runs within configured duration.
4. Result card reveals image, dish, duration, difficulty, and eligibility reasons.
5. Primary action: **Accept quest**.
6. Secondary actions: Reroll, View recipe, Skip today.
7. Accepting opens the quest briefing, then cooking mode.

The result must be available to assistive technology without waiting for animation.

### 3.4 Empty draw recovery

Message: “Nothing matches all 4 filters yet.”

Show constraint chips with counts:

- Dinner — 8 dishes
- ≤20 minutes — 2 dishes
- Vegetarian — 1 dish
- Not recently cooked — 0 dishes

Actions:

- Include recently cooked (recommended)
- Raise duration to 30 minutes
- Clear all filters
- Add a dish

Never show a generic error for a valid empty pool.

### 3.5 Cooking mode

- Full-screen, distraction-reduced layout.
- Top: dish name, elapsed time, exit/save action.
- Segmented view: Ingredients | Steps.
- Ingredients use large checkboxes.
- One recipe step is visually active at a time, with previous/next and step list access.
- Optional timer button when a step has duration.
- Persistent completion button appears after at least one step, but completion requires confirmation if steps remain.
- Wake-lock status is shown non-intrusively when supported.

### 3.6 Completion flow

1. Completion summary appears immediately.
2. XP count animates to the level bar, or updates statically in reduced-motion mode.
3. Show unlocked achievements one at a time.
4. Optional rating (1–5) and note.
5. Actions: Done, Cook again, View progress.

A celebration must never trap the user or block Back.

## 4. Screen specifications

### 4.1 Home — Quest Hub

Priority order:

1. Compact header: avatar, greeting, level/XP.
2. Active cooking quest card, if present.
3. Large “Draw tonight’s meal” hero card.
4. Daily quest progress card.
5. Continue building cookbook prompt if fewer than five dishes.
6. Recent meals carousel/list.
7. Current streak and one upcoming achievement.

Do not crowd the home page with all metrics. Progressive detail belongs in Progress.

### 4.2 Cookbook

- Search field remains visible.
- Filter chips scroll horizontally on small screens.
- Toggle grid/list.
- Dish card: image/placeholder, name, duration, difficulty, tags, favorite, last cooked.
- Floating Add button with text label where space allows.
- Bulk archive is post-MVP; avoid complex selection mode initially.

Empty state:

> “Your quest deck is empty. Add dishes you already love, then let Random Cook choose.”

### 4.3 Dish detail

- Hero image or generated color tile.
- Name and metadata.
- “Include in draw” status.
- Ingredients and steps.
- Last cooked and times cooked.
- Actions: Start cooking, Edit, Duplicate, Archive.

### 4.4 Draw arena

- Darker, focused surface distinct from normal content screens.
- Eligible-count badge.
- Large original covered-dish, card-deck, or recipe-orb visual.
- Filter tray opens as a bottom sheet.
- Draw CTA sits in the thumb-friendly lower middle.
- Use deterministic animation state so reopening a resolved draw does not redraw.

### 4.5 Progress

Use a non-linear **Kitchen Journey** path:

- Large level card and next reward.
- Curved or staggered milestone nodes.
- Current node has high-contrast ring and text label.
- Completed nodes use checkmarks, not color alone.
- Locked cosmetic nodes remain readable and explain requirements.
- Tabs/sections: Journey, Achievements, Flavor Atlas, Stats.

### 4.6 Settings

Groups:

- Draw behavior
- Appearance and motion
- Sound and haptics
- Accessibility
- Backup and restore
- PWA installation/help
- Data and privacy
- About/randomness explanation

Destructive controls are visually separated at the bottom.

## 5. Original design system

### 5.1 Visual personality

Keywords: playful, warm, capable, collectible, tactile, clean.

Avoid: casino imagery, childish clutter, food-photo overload, inaccessible neon-on-neon text, or realistic loot boxes.

### 5.2 Color tokens

The palette should feel energetic and food-oriented while remaining original.

| Token | Light value | Dark value | Use |
|---|---|---|---|
| `--color-bg` | `#F7F5FF` | `#10101A` | App background |
| `--color-surface` | `#FFFFFF` | `#1A1A28` | Cards/sheets |
| `--color-surface-raised` | `#F0ECFF` | `#24243A` | Raised or selected cards |
| `--color-primary` | `#6C4DFF` | `#9B87FF` | Primary navigation/actions |
| `--color-accent` | `#FFCA3A` | `#FFD764` | Rewards, draw highlights |
| `--color-coral` | `#FF6B6B` | `#FF8585` | Food warmth, warnings where suitable |
| `--color-mint` | `#35C98F` | `#58DCAA` | Success/progress |
| `--color-info` | `#3B82F6` | `#73A8FF` | Informational states |
| `--color-text` | `#191829` | `#F7F6FF` | Primary text |
| `--color-text-muted` | `#68657A` | `#B9B5CB` | Secondary text |
| `--color-danger` | `#C9344A` | `#FF788B` | Destructive/error |
| `--color-focus` | `#1D6EEB` | `#FFD764` | Focus ring |

Validate actual component combinations to WCAG 2.2 AA. Tokens do not guarantee contrast by themselves.

### 5.3 Typography

- Display: rounded geometric sans, e.g. **Nunito Sans** or a bundled equivalent.
- Body: highly readable sans, e.g. **Inter** or system UI.
- Use at most two font families.
- Body minimum: 16 px.
- Cooking-mode instruction target: 18–20 px.
- Line height: 1.45–1.65 for body text.
- Do not put essential text inside images.

### 5.4 Shape and depth

- Card radius: 20–28 px.
- Small controls: 12–16 px.
- Pills: full radius.
- Use 1–3 layered shadows rather than heavy glass blur everywhere.
- Raised game cards may use a 3–5 px darker bottom edge for tactile depth.
- Avoid nesting more than two rounded card surfaces.

### 5.5 Iconography and illustration

- Consistent rounded line or duotone icon set.
- Food/category illustrations must be original or properly licensed.
- Provide text labels for navigation icons.
- Decorative illustrations use empty alt text.
- Dish photos use user-provided alt/name context.

## 6. Components

Required reusable components:

- `AppShell`
- `BottomNavigation` / `DesktopNavigation`
- `LevelProgress`
- `QuestCard`
- `DailyQuestCard`
- `DishCard`
- `DishForm`
- `IngredientEditor`
- `RecipeStepEditor`
- `DrawArena`
- `DrawFilterSheet`
- `DrawResultCard`
- `CookingStepper`
- `AchievementBadge`
- `RewardToast`
- `EmptyState`
- `OfflineBanner`
- `InstallPrompt`
- `ConfirmDialog`
- `ErrorBoundary`

Each component needs default, hover where relevant, focus, active, disabled, loading, error, empty, and reduced-motion behavior.

## 7. Motion and game feel

### Motion tokens

- Quick feedback: 100–160 ms
- Standard transition: 180–260 ms
- Draw anticipation: 800–1800 ms
- Celebration: ≤ 2000 ms
- Easing: smooth deceleration; avoid elastic movement for large surfaces

### Draw presentation concept

Use an original “recipe deck”:

1. Three recipe cards shuffle with dish silhouettes.
2. The eligible count pulses once.
3. One card moves to center and flips/reveals.
4. A warm accent ring appears around the selected dish.

Reduced motion: fade from covered card to result in ≤150 ms with no rotation, particle movement, or parallax.

### Haptics and sound

- Feature-detect APIs.
- Never require sound to understand state.
- Default sound can be off until the user opts in.
- Provide independent toggles.

## 8. Responsive behavior

| Breakpoint intent | Behavior |
|---|---|
| 320–599 px | Single column, bottom nav, full-width sheets, thumb-first controls |
| 600–899 px | Wider cards, two-column cookbook where suitable, bottom nav retained |
| 900–1199 px | Left navigation, two-panel cookbook/detail where useful |
| ≥1200 px | Constrained content width, 3–4 column cookbook, centered draw arena |

Do not rely on hover. Landscape cooking mode must keep current step and next action visible.

## 9. Accessibility behavior

- Logical heading order per screen.
- Visible focus ring on all interactive controls.
- Minimum target size: 44 × 44 CSS px.
- Bottom navigation has current-page state.
- Draw result heading receives programmatic focus after resolution.
- Live regions are polite except blocking errors.
- Progress bars expose label, current value, and max.
- Reorderable ingredients/steps provide keyboard move buttons as an alternative to drag.
- Color is never the only indicator for rarity, completion, difficulty, or error.
- All animations honor `prefers-reduced-motion` plus the in-app override.
- Cooking mode supports 200% text zoom without losing controls.

## 10. Content voice

Tone: warm, concise, encouraging, practical.

| Situation | Preferred copy | Avoid |
|---|---|---|
| Draw CTA | “Draw my meal” | “Gamble now” |
| Reroll | “Pick another” | “Bad choice?” |
| Empty pool | “No dishes match all filters” | “You have no options” |
| Abandon quest | “Stop this cooking session?” | “Give up” |
| Missed streak | “Welcome back—start a new streak today” | “You lost your streak” |
| Completion | “Dinner quest complete!” | Excessive praise or infantilizing language |

## 11. Design handoff checklist

Before a screen is implementation-ready, it must include:

- Mobile and desktop layout
- Empty/loading/error/offline states
- Keyboard focus order
- Reduced-motion variant
- Text at 200% zoom
- Long dish names and long ingredient text
- No-photo fallback
- Dark and light theme
- Component token mapping
- Acceptance criteria reference
