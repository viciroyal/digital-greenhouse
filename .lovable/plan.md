# Show only plants that fit the chosen planting month

## What you will see

My First Garden will ask **“When will you plant?”** after **“Where do you live?”** The child taps one of the 12 months, with a calendar picture and short words. That single tap opens the garden, matching the other one-answer questions. The wizard becomes five questions plus the garden result.

### Plant picks that fit the month
- The plant list will include only crops whose estimated planting window contains the chosen month. Plants outside that month will be hidden, not shown with warnings.
- When a state and growing zone are chosen, the month check will use the existing zone-aware frost-date estimates.
- If location is skipped, the check will use general season months and say that this is a broader estimate.
- A crop with no planting-season information will not be treated as a confirmed monthly match.
- The existing space, sunshine, growing-zone, companion, and variety rules will still apply.

### A clear, calm result
- The garden heading will say **“Planting in March”** (or the chosen month), and the printed plan will include it.
- Each plant will show its estimated planting months and one plain line: **“This month fits its planting time.”**
- A still note will say: **“This is an estimate. Check the seed packet and local weather with a grown-up.”** It will not promise that every plant is perfect or safe to plant today.
- If no plants fit all the choices, the child will see **“No plants fit all those choices for this month.”** Buttons for **Change month** and **Change what to grow** will return to those questions.

### The same month in the garden plan
- **Plan where these go** will carry the chosen month with the exact plant picks into the advanced garden plan.
- **When to plant** will name that chosen month. The existing beds, pots, spacing, and plant-grouping rules will not change.
- The month will be saved with the existing bed settings and restored after reload. Older saved gardens without a month will still open.
- Studio Intake and the 10 × 10 page will stay unchanged.

## Technical details

- Extend `src/lib/frostDates.ts` with numeric month helpers and `cropFitsPlantingMonth`. Support case-insensitive seasons, early/late season labels, winter windows that cross the year boundary, and year-round zones. Keep the existing display-window functions compatible, and share the month mapping with `PlantingCalendar` instead of maintaining two different calendars.
- In `src/pages/FirstGarden.tsx`, add `plantingMonth`, the new question, the First/Then text, and the month filter before `pickRecipe`. Update the step count, Back behavior, empty state, result text, printing, and navigation state.
- Add an optional validated `plantingMonth` to `src/components/crop-oracle/savedBedPlan.ts` and the existing `garden-bed-settings` function plan schema; redeploy that function. No database table or crop-data migration is needed.
- Pass the month through `src/pages/CropOracle.tsx` into `PlantingCalendar`, include it in the existing saved-plan snapshot, and restore it with the other plan settings.
- Add focused tests for month inclusion/exclusion, missing season data, winter wraparound, year-round zones, no-location estimates, the five-question wizard, empty results, and old/new saved plans. Update `wizardChoices.test.tsx` to exercise the real navigation state.
- Update the User Guide’s My First Garden steps and planting-time explanation.
- Check the complete flow in the running app at phone, 957 px, and desktop sizes: choose a state and month, confirm every suggested plant fits, change answers with Back, carry the picks into the garden plan, save and reload, and verify there is no sideways overflow.
