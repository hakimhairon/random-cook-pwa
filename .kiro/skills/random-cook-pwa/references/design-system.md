# Design System Reference

Load this reference for screens, components, motion, copy, or styling.

## Direction

Create an original gamified cooking experience inspired broadly by playful education progression interfaces. Do not copy the supplied Dribbble shot’s exact layouts, illustrations, branding, assets, or component geometry.

Experience keywords: **warm, playful, capable, collectible, tactile, uncluttered**.

Avoid casino language, loot-box imagery, guilt, false urgency, and childish clutter.

## Navigation

Mobile bottom navigation:

1. Home
2. Cookbook
3. Draw (visually prominent center item)
4. Progress
5. Settings

Desktop adapts to a left rail/top navigation. Draw remains the clearest primary action.

## Color tokens

```css
:root {
  --color-bg: #F7F5FF;
  --color-surface: #FFFFFF;
  --color-surface-raised: #F0ECFF;
  --color-primary: #6C4DFF;
  --color-accent: #FFCA3A;
  --color-coral: #FF6B6B;
  --color-mint: #35C98F;
  --color-info: #3B82F6;
  --color-text: #191829;
  --color-text-muted: #68657A;
  --color-danger: #C9344A;
  --color-focus: #1D6EEB;
}

[data-theme='dark'] {
  --color-bg: #10101A;
  --color-surface: #1A1A28;
  --color-surface-raised: #24243A;
  --color-primary: #9B87FF;
  --color-accent: #FFD764;
  --color-coral: #FF8585;
  --color-mint: #58DCAA;
  --color-info: #73A8FF;
  --color-text: #F7F6FF;
  --color-text-muted: #B9B5CB;
  --color-danger: #FF788B;
  --color-focus: #FFD764;
}
```

Validate actual combinations to WCAG 2.2 AA.

## Shape/type

- Card radius: 20–28 px.
- Control radius: 12–16 px; pill chips use full radius.
- Primary touch target: at least 44 × 44 CSS px.
- Display type may use a rounded geometric sans.
- Body uses a readable sans at 16 px minimum.
- Cooking instructions target 18–20 px.
- No essential text inside images.

## Game UI patterns

- Home is a Quest Hub, not a dense dashboard.
- Draw arena is focused and visually distinct.
- Result card explains why the dish qualified.
- Kitchen Journey uses staggered milestone nodes with text/check indicators.
- Flavor Atlas groups cuisines/tags into explorable regions without blocking content.
- Achievement badges always include names and unlock reasons.
- Progress is understandable without color or animation.

## Motion

- Quick feedback: 100–160 ms.
- Standard transition: 180–260 ms.
- Draw anticipation: 800–1800 ms.
- Celebration: ≤2 seconds and dismissible.

Reduced-motion mode removes flip, spin, parallax, particles, large translation, and count-up effects. Use a short fade or immediate state change.

Selection logic completes independently from animation.

## Content voice

Use short, warm, practical language:

- “Draw my meal”
- “Pick another”
- “Accept quest”
- “Dinner quest complete!”
- “Welcome back—start a new streak today”

Avoid:

- “Gamble”
- “Bad choice”
- “Give up”
- “You failed/lost your streak”
- Claims that recipes are allergy-safe, healthy, or medically appropriate

## Required states

Every major component/screen defines:

- Default
- Focus/active/disabled as applicable
- Empty
- Error/recovery
- Offline impact
- Long text/no image
- Light/dark
- Reduced motion
- 320 px/200% zoom

## Accessibility

- Semantic HTML and visible focus.
- Current navigation state.
- Route/title/focus management.
- Result heading announced once.
- Keyboard alternatives for reorder and optional gestures.
- Color, sound, and motion never carry meaning alone.
- Progress exposes labelled numeric values.
- Celebrations use polite announcements and never trap focus.
