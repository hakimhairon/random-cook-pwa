# User Stories and Acceptance Criteria — Random Cook

## 1. Conventions

- **P0:** required for MVP release.
- **P1:** next release.
- Acceptance scenarios describe observable behavior, not component implementation.
- Core scenarios must be automated where practical; manual-only evidence is acceptable for install prompts, platform haptics, and assistive-technology review.

## 2. Onboarding

### US-ONB-01 — Understand the product (P0)

**As a** first-time user, **I want** a short explanation **so that** I know why the app needs my dishes.

```gherkin
Given I have no local profile
When I open Random Cook
Then I see the Add → Draw → Cook loop
And optional fields do not block me
And I can choose starter dishes or add my own
And no account is required
```

### US-ONB-02 — Start with sample dishes (P0)

```gherkin
Given I am on starter dish selection
When I select at least two dishes and continue
Then independent editable copies are added to my cookbook
And the Draw action becomes available
And starter data can be edited or deleted like user-created data
```

### US-ONB-03 — Prevent an unusable first draw (P0)

```gherkin
Given I have fewer than two active dishes
When I attempt to open the draw arena
Then the app explains that more choices are needed
And offers Add dish and Select starter dishes
And does not present an error state
```

## 3. Cookbook

### US-DISH-01 — Add a quick dish (P0)

```gherkin
Given I am on Add dish
When I enter a valid name and save
Then the dish is persisted as active
And it appears in the cookbook
And it is eligible for unfiltered draws
And refresh does not lose it
```

### US-DISH-02 — Add complete recipe details (P0)

```gherkin
Given I am editing a dish
When I add ingredients and ordered recipe steps
And add duration, difficulty, cuisine, meal type, and tags
Then every valid field is restored in the same order after reload
And the dish is marked as a complete recipe
```

### US-DISH-03 — Recover a form draft (P0)

```gherkin
Given I changed a dish form without saving
When the page is unexpectedly refreshed
Then the app offers the recoverable draft
And does not overwrite the last valid saved dish automatically
And I can discard the draft
```

### US-DISH-04 — Reorder without drag (P0)

```gherkin
Given a recipe has three ingredients
When I focus the second ingredient and activate Move up
Then it becomes the first ingredient
And focus remains on the moved row
And a screen reader receives a concise position update
```

### US-DISH-05 — Archive a dish (P0)

```gherkin
Given an active dish exists in completed history
When I archive it
Then it no longer appears in eligible draw pools
And completed history still displays the dish snapshot
And I can restore the dish later
```

### US-DISH-06 — Permanently delete a dish (P0)

```gherkin
Given an archived dish exists
When I choose permanent delete
Then the app explains that historical snapshots remain
And requires confirmation
And after confirmation the dish is removed from the cookbook
And historical cooking entries remain readable
```

### US-DISH-07 — Search and filter cookbook (P0)

```gherkin
Given my cookbook contains dishes across tags and cuisines
When I enter a partial case-insensitive name and select a tag
Then only dishes matching both constraints are shown
And clearing filters restores the collection
And an empty match state offers Clear filters
```

## 4. Draw

### US-DRW-01 — Draw an eligible dish (P0)

```gherkin
Given I have at least two active eligible dishes
When I activate Draw my meal
Then exactly one existing eligible dish is selected
And the result identifies active filter reasons
And the draw event is persisted before I act on it
```

### US-DRW-02 — Apply filters (P0)

```gherkin
Given I have dinner dishes with different durations
When I filter for Dinner and at most 30 minutes
Then every eligible dish has Dinner meal type
And every eligible dish with a known duration is at most 30 minutes
And the eligible count updates before drawing
```

A product decision is required for unknown duration: default MVP behavior excludes unknown values from maximum-duration filters and explains this in the filter help.

### US-DRW-03 — Avoid immediate repetition (P0)

```gherkin
Given the last accepted dish is A
And at least one other eligible dish exists
When I start the next draw with equivalent filters
Then A is excluded from that draw
```

### US-DRW-04 — Relax recent history safely (P0)

```gherkin
Given every filtered dish is in the recent-history window
When I draw
Then the app restores the least recently cooked candidate set
And completes the draw
And the result explains that recent-history avoidance was relaxed
```

### US-DRW-05 — Explain an empty pool (P0)

```gherkin
Given no active dish satisfies all explicit filters
When I open or attempt the draw
Then no random selection runs
And the app shows counts for relevant constraints
And offers specific relaxations and Clear all filters
```

### US-DRW-06 — Reroll freely (P0)

```gherkin
Given a draw result is visible
When I choose Pick another
Then no XP or currency is charged
And a new draw event links to the previous draw
And the previous action becomes rerolled
And the next result is stable after refresh
```

### US-DRW-07 — Skip a dish today (P0)

```gherkin
Given a selected dish is visible
When I choose Skip today
Then it receives cooldown until the next local day
And it is excluded from subsequent draws during that period
And I can undo the skip
```

### US-DRW-08 — Reduced-motion draw (P0)

```gherkin
Given reduced motion is enabled
When I draw
Then the result appears with no card flip, spin, parallax, or particles
And functional feedback completes within 150 milliseconds after selection
And the same dish would be selected regardless of presentation mode
```

## 5. Cooking session

### US-COOK-01 — Accept a result (P0)

```gherkin
Given a resolved draw result exists
When I accept the quest
Then one active cooking session is created
And it contains an immutable snapshot of the current recipe
And the draw action becomes accepted
And I enter cooking mode
```

### US-COOK-02 — Prevent competing active sessions (P0)

```gherkin
Given an active cooking session exists
When I try to accept another dish
Then the app offers Resume current, Abandon current, or Cancel
And does not create a second active session without confirmation
```

### US-COOK-03 — Persist cooking progress (P0)

```gherkin
Given I am in an active cooking session
When I check ingredients and complete recipe steps
And close and reopen the app
Then the checks, completed steps, and current step are restored
```

### US-COOK-04 — Complete once (P0)

```gherkin
Given an active cooking session exists
When I confirm completion
Then its status becomes completed
And history contains one new entry
And progression rewards are written once
When completion is retried for the same session
Then the existing reward summary is returned
And no additional XP, coins, streak day, or achievement is created
```

### US-COOK-05 — Edit reflection without duplicate reward (P0)

```gherkin
Given a completed session exists
When I add or change its rating and note
Then the reflection is saved
And reflection XP is awarded at most once
And cooking-completion XP is not repeated
```

### US-COOK-06 — Abandon without punishment (P0)

```gherkin
Given a cooking session is active
When I confirm Stop cooking session
Then it becomes abandoned
And no XP is removed
And the dish remains available under normal draw rules
```

## 6. Gamification

### US-GAM-01 — See level progress (P0)

```gherkin
Given progression events exist
When I open Home or Progress
Then the displayed total XP equals the event ledger sum after reset baseline rules
And the level matches the documented threshold table
And progress exposes current and maximum values accessibly
```

### US-GAM-02 — Unlock achievement once (P0)

```gherkin
Given I have completed nine unique dishes
When I complete a tenth unique dish
Then UNIQUE_10 unlocks once
And its XP event is created once
And reopening the app does not replay the unlock as new
```

### US-GAM-03 — Maintain a daily streak (P0)

```gherkin
Given I completed cooking yesterday
When I complete cooking today in the current local timezone
Then my current streak increases by one
And additional completions today do not increase it again
```

### US-GAM-04 — Use a Rest Day Token (P0)

```gherkin
Given I have a Rest Day Token
And my last streak completion was two local days ago
When I complete a cooking quest today
Then one token is consumed
And the missed day is bridged
And the activity explanation states that a Rest Day Token was used
```

### US-GAM-05 — No shaming after a break (P0)

```gherkin
Given my prior streak ended
When I return to Home
Then the app invites me to start a new streak
And does not use failure, loss, or guilt language
And all previously earned XP and achievements remain
```

### US-GAM-06 — Complete an achievable daily quest (P0)

```gherkin
Given the local day has changed
When the app generates a daily quest
Then the quest is achievable from my current cookbook
And it has a stable period key
And completing it awards the documented reward once
```

## 7. History and progress

### US-HIS-01 — View immutable cooking history (P0)

```gherkin
Given I completed a dish and later edited or deleted its source recipe
When I open that history entry
Then it shows the recipe snapshot used during cooking
And identifies that the current source changed or no longer exists when relevant
```

### US-HIS-02 — View useful local insights (P0)

```gherkin
Given completed sessions exist
When I open Progress
Then I can see total meals, unique dishes, current/best streak, and level
And charts or paths have equivalent text summaries
```

## 8. Backup and data control

### US-DAT-01 — Export backup offline (P0)

```gherkin
Given local data exists and the device is offline
When I export a backup
Then a versioned Random Cook JSON file is generated locally
And it includes the selected content classes
And no network request is required
```

### US-DAT-02 — Preview import (P0)

```gherkin
Given I select a supported backup
When validation finishes
Then I see schema version, counts, conflicts, invalid records, and approximate size
And no existing data has changed
```

### US-DAT-03 — Reject unsafe/invalid import (P0)

```gherkin
Given a selected file is malformed, too large, unsupported, or contains invalid records
When import validation runs
Then the app does not mutate existing data
And reports the actionable reason
And imported HTML or script is never executed
```

### US-DAT-04 — Replace transactionally (P0)

```gherkin
Given a valid backup preview exists
When I choose Replace all and complete confirmation
Then all replacement writes succeed together
Or all writes roll back
And derived level, achievements, and streak caches are recalculated
```

### US-DAT-05 — Delete local data (P0)

```gherkin
Given local data exists
When I choose Delete all local data
Then consequences and backup option are shown
And typed confirmation is required
And cancellation preserves everything
```

## 9. PWA and resilience

### US-PWA-01 — Install after value (P0)

```gherkin
Given the browser reports the app as installable
And I have completed a meaningful action
When the app offers installation
Then I may install, dismiss, or defer
And dismissal is respected
And the prompt does not block the current task
```

### US-PWA-02 — Complete the core loop offline (P0)

```gherkin
Given I loaded the app online at least once and have three dishes
When I go offline and reopen the app
Then I can add or edit a dish
And draw and accept a result
And complete cooking
And preserve history and progression after another reload
```

### US-PWA-03 — Apply update safely (P0)

```gherkin
Given a new service worker is waiting
And I have unsaved form changes
When I choose Update now
Then the draft is saved or I am asked to resolve it
And the app activates the update once
And reloads without a loop
```

### US-PWA-04 — Recover from image quota (P0)

```gherkin
Given text recipe data is valid
And image persistence exceeds available storage
When I save the dish
Then the app preserves or offers to save the text without the image
And reports how to free space or export data
```

## 10. Accessibility and responsive behavior

### US-A11Y-01 — Keyboard-only primary flow (P0)

```gherkin
Given I use only a keyboard
When I add a dish, draw, accept, complete steps, and finish cooking
Then every action is reachable in logical order
And focus is always visible
And dialogs return focus to their trigger
```

### US-A11Y-02 — Screen-reader draw result (P0)

```gherkin
Given a screen reader is active
When a draw resolves
Then the selected dish heading receives focus or is announced once
And eligibility reasons and actions have programmatic labels
And animation status does not flood the live region
```

### US-A11Y-03 — Zoom and reflow (P0)

```gherkin
Given the viewport is 320 CSS pixels wide or text is zoomed to 200 percent
When I use every P0 route
Then content does not require two-dimensional scrolling
Except for intrinsically two-dimensional content with a text alternative
And primary controls remain visible and usable
```

## 11. Release journey

```gherkin
Given I am a first-time user on a supported mobile browser
When I complete onboarding with three starter dishes
And add one personal dish with ingredients and steps
And draw with a duration filter
And reroll once
And accept and complete the result
Then I receive one completion reward
And history records the recipe snapshot
And progress shows the correct XP and level
When I install and reopen offline
Then my cookbook, history, settings, and progress remain available
When I export and restore into a clean profile
Then entity order, references, and reward idempotency remain valid
```
