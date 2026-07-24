# Gamification System — CookQuest

## 1. Purpose

Gamification should make routine home cooking feel rewarding without increasing decision fatigue. It must support the product loop rather than become a separate game.

**Core loop:**

> Build cookbook → Draw a quest → Cook → Complete → Earn progress → Discover the next goal

## 2. Design principles

1. **Competence over compulsion:** rewards show growth and variety, not scarcity anxiety.
2. **No punishment:** breaks, rerolls, and abandoned sessions never remove XP.
3. **Meaningful actions only:** repeated taps and edits do not farm rewards.
4. **Immediate clarity:** after every reward, explain what was earned and why.
5. **Optional intensity:** users may disable sound, haptics, particles, and streak messaging.
6. **Local-first integrity:** progression derives from an append-only event ledger and is reconstructable.
7. **No monetized randomness:** dish draws and rewards never require payment.

## 3. Player identity

The user is a **Kitchen Adventurer**. Dishes are **quests**, recipe steps are **quest steps**, and cookbook variety fills a **Flavor Atlas**.

Suggested optional mascot: **Miso**, an original rounded cooking-pot character. The mascot provides short neutral encouragement but never expresses disappointment.

## 4. Progression model

### 4.1 XP events

| Event | XP | Frequency and guardrail |
|---|---:|---|
| Complete onboarding | 25 | Once per profile |
| Add first complete dish | 30 | Once; dish needs ≥1 ingredient and ≥1 step |
| Add another complete dish | 10 | Once per dish ID; maximum 100 XP/day |
| Accept a drawn quest | 5 | Once per accepted draw; maximum 15 XP/day |
| Complete a cooking quest | 50 | Once per session |
| Complete a new dish for first time | +25 | Once per dish |
| Cook a dish not used in last 10 completions | +10 | Once per completion |
| Add a post-cook rating/note | 5 | Once per completed session |
| Earn an achievement | Varies | 10–100 according to achievement tier |
| Complete daily quest | 20 | Once per local day |
| Complete weekly quest | 75 | Once per local week |

No XP is awarded for rerolling, opening the app, toggling ingredients, reordering steps, repeated imports, or editing existing content.

### 4.2 Level curve

Use a transparent cumulative threshold table for the first 20 levels. Continue beyond level 20 with the formula below.

| Level | Title | Cumulative XP |
|---:|---|---:|
| 1 | Kitchen Newcomer | 0 |
| 2 | Prep Helper | 100 |
| 3 | Pan Rookie | 250 |
| 4 | Flavor Scout | 450 |
| 5 | Home Cook | 700 |
| 6 | Recipe Ranger | 1,000 |
| 7 | Spice Tamer | 1,350 |
| 8 | Meal Maker | 1,750 |
| 9 | Kitchen Crafter | 2,200 |
| 10 | Dinner Hero | 2,700 |
| 11 | Taste Explorer | 3,250 |
| 12 | Sauce Specialist | 3,850 |
| 13 | Pantry Pro | 4,500 |
| 14 | Cuisine Captain | 5,200 |
| 15 | Flavor Guardian | 5,950 |
| 16 | Master of Mise | 6,750 |
| 17 | Culinary Champion | 7,600 |
| 18 | Kitchen Sage | 8,500 |
| 19 | Feast Architect | 9,450 |
| 20 | Legendary Home Cook | 10,450 |

For `level > 20`, the XP needed from the previous level is:

```text
nextLevelDelta = roundToNearest50(1000 + (level - 20) * 100)
```

Titles above level 20 may repeat “Legendary Home Cook” with a visible level number. Do not imply professional culinary certification.

### 4.3 Level-up behavior

- Trigger once when crossing a threshold.
- Display title, new level, and one unlocked cosmetic if available.
- Keep animation under 2 seconds; allow immediate dismissal.
- Queue simultaneous achievement notices rather than stacking modals.
- Use an aria-live polite text equivalent.
- In reduced-motion mode, replace movement and particles with a static highlighted card.

## 5. Coins and cosmetics

Coins are optional soft currency earned through cooking and challenges. They never affect random draw odds and are never sold in MVP.

| Event | Coins |
|---|---:|
| Complete cooking quest | 10 |
| First time cooking a dish | +5 |
| Daily quest | 5 |
| Weekly quest | 20 |
| Achievement | 5–30 |

Coins may unlock:

- Profile frames
- Draw-card backs
- Non-functional kitchen themes
- Mascot accessories
- Celebration styles

All essential themes must retain WCAG contrast. Users may choose the default theme without spending coins.

## 6. Streak system

### 6.1 Definition

A streak day is a local calendar day with at least one completed cooking session. Multiple completions on the same day do not increase the streak more than once.

### 6.2 Forgiving rules

- The streak increases when today follows the last streak day.
- Completing again on the same day preserves the current value.
- Missing a day consumes one available **Rest Day Token** automatically if present.
- A token bridges one missed day only.
- If no token exists, the next completion begins a new streak at 1.
- Never display “You failed” or subtract earned rewards.
- Users can hide streak UI while retaining the underlying history.

### 6.3 Rest Day Tokens

- Maximum held: 2.
- Earn one after every 7 total completed cooking sessions, if below the cap.
- Do not sell tokens.
- Explain token use in the activity timeline.

## 7. Quest system

### 7.1 Active cooking quest

Accepting a drawn dish creates the active cooking quest. It has:

- Dish snapshot
- Ingredient checklist
- Ordered steps
- Started timestamp
- Optional target duration
- Completion progress
- Finish or abandon action

Abandoning has no penalty. The same dish may be drawn later unless cooldown or recent-history rules exclude it.

### 7.2 Daily quests

Generate locally at the first app open of a local day. Select only achievable quests based on existing data.

| Daily quest | Eligibility | Completion |
|---|---|---|
| Trust the Draw | At least 3 eligible dishes | Accept and complete the first accepted draw of the day |
| Try Something Different | At least 5 dishes, ≥2 cuisines/tags | Complete a dish outside the most-cooked category |
| Quick Win | At least one dish ≤30 minutes | Complete a qualifying dish |
| Recipe Keeper | At least one incomplete dish | Add an ingredient and step to make it complete |

A user may swap one daily quest for free. If no quest is achievable, default to “Complete any cooking quest.”

### 7.3 Weekly quests

Weekly quests reset using local Monday 00:00. Examples:

- Complete 3 cooking quests.
- Cook 2 unique dishes.
- Add and cook one new dish.
- Complete dishes from 2 cuisines or custom tags.

Progress must be derivable from events; do not rely only on mutable counters.

## 8. Achievements

### Starter tier

| Code | Name | Trigger | XP |
|---|---|---|---:|
| `FIRST_DRAW` | Fate Decided | Complete the first draw | 10 |
| `FIRST_COOK` | Quest Complete | Complete the first cooking session | 25 |
| `COOKBOOK_5` | Recipe Recruiter | Own 5 active dishes | 20 |
| `FIRST_NEW_DISH` | Brave Bite | Cook a dish never completed before | 20 |
| `STREAK_3` | Three-Day Sizzle | Reach a 3-day streak | 20 |

### Explorer tier

| Code | Name | Trigger | XP |
|---|---|---|---:|
| `UNIQUE_10` | Flavor Explorer | Complete 10 unique dishes | 50 |
| `CUISINE_5` | Passport to Flavor | Complete dishes from 5 cuisines/tags | 50 |
| `QUICK_5` | Weeknight Wizard | Complete 5 dishes marked ≤30 minutes | 40 |
| `STREAK_7` | Full Week Feast | Reach a 7-day streak | 50 |
| `COOK_25` | Reliable Cook | Complete 25 total sessions | 50 |

### Mastery tier

| Code | Name | Trigger | XP |
|---|---|---|---:|
| `UNIQUE_25` | Flavor Atlas | Complete 25 unique dishes | 100 |
| `COOK_100` | Hundred Plates | Complete 100 sessions | 100 |
| `STREAK_30` | Kitchen Rhythm | Reach a 30-day streak | 100 |
| `RATING_25` | Taste Historian | Rate 25 completed meals | 75 |

Achievement unlocks are idempotent by `(profileId, achievementCode)`.

## 9. Flavor Atlas

The Flavor Atlas is a collectible progress view inspired by a learning path, implemented as an original design.

- Each cuisine or custom collection is a region.
- A region begins locked visually only when it contains no user dishes; it must not block access.
- Adding a dish reveals the region.
- Cooking unique dishes fills region nodes.
- Completing configurable milestones awards a region badge.
- Nodes are content progress, not a forced linear path.

Example region card:

```text
Southeast Asia  3 / 6 explored
● Nasi Goreng   ● Tom Yum   ● Chicken Rice   ○ Laksa   ○ User dishes...
Reward at 5 unique dishes: Explorer frame
```

## 10. Feedback specification

| Moment | Visual | Haptic/audio | Accessible equivalent |
|---|---|---|---|
| Draw begins | Cards/tiles cycle or a covered dish spins | Light tick, optional | “Drawing from 8 eligible dishes” |
| Result | Selected card lifts with yellow/gold rim | Medium tap, short chime | Heading receives focus: “Tonight’s pick: …” |
| Step complete | Progress bar fills | Light tap | Updated step count announced politely |
| Quest complete | XP flies to progress bar; brief particles | Success tap/chime | Summary text with earned XP |
| Achievement | Badge card reveal | Optional chime | Badge name and reason |
| Level up | Path node illuminates | Success pattern | New level/title announcement |

Avoid flashing, rapid scale changes, and motion that moves large regions of the screen unexpectedly.

## 11. Anti-abuse and consistency

- Every progression event has a UUID and unique source key.
- Completing the same session twice returns the existing reward result.
- Imports deduplicate events and achievements by stable IDs.
- Device clock changes may affect local streak display but must not duplicate daily/weekly rewards.
- Daily reward keys use local date plus quest ID; weekly rewards use ISO week plus quest ID.
- Deleting a dish does not delete legitimately earned XP.
- Resetting progression requires explicit confirmation and writes a new baseline rather than corrupting history.

## 12. Telemetry events, if opt-in analytics is added

- `draw_started` — eligible count and active filter names, not ingredient text
- `draw_resolved` — selected dish ID hashed or local-only
- `draw_action` — accept/reroll/skip
- `quest_completed` — duration bucket and first-time flag
- `achievement_unlocked` — code
- `pwa_installed`

Never collect recipe text, ingredient names, notes, photos, or exported data without separate explicit consent.
