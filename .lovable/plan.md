# One garden journey: Plan, Get ready, Plant, Care

## What changes for the gardener

The garden screen stops being a wall of buttons. It becomes four big steps in a row, and each step shows only what helps with that step.

```text
[ 1 Plan ]  [ 2 Get ready ]  [ 3 Plant ]  [ 4 Care ]
------------------------------------------------------
            Garden picture (Bed 1 | Pot 2)
------------------------------------------------------
 Next: Choose your bed size            [ Do this now ]
 Helpful for this step:  [ ... ] [ ... ] [ ... ]
 Bed settings saved.                [ Save bed settings ]
```

- The step you are on is highlighted. Finished steps get a tick.
- One sentence says what to do next, with one big button that opens it.
- Under it, two to four helper buttons for that step only. Everything else is tucked into a single "All garden tools" button.
- Tapping any step is always allowed, so nobody gets stuck.
- The garden picture, the pop-ups, the Bed/Pot buttons and Save bed settings stay as they are.

## What sits in each step

| Step | Main actions | Helpers shown beside it |
|---|---|---|
| 1 Plan | My plants (or Sort my plants), Bed size | Choose plant neighbors, Plants that help with bugs |
| 2 Get ready | Before I plant jobs | Get the soil ready, When to plant, Start my seeds, Get supplies with a grown-up |
| 3 Plant | Mark plant spots, My garden layout, Planted plants | Plant a tree with a grown-up |
| 4 Care | This week's jobs | Planted plants (photos and notes), Print my plan |

Weather, growing zone, music settings and Music & garden learning stay under "All garden tools".

## How the next action is chosen

The first unmet item in this list is the next action:

1. No bed size chosen: "Choose your bed size."
2. Changes not saved: "Save your bed settings."
3. Before I plant jobs not all ticked: "Do your before-planting jobs."
4. No spots marked: "Mark where your plants go."
5. Marked spots not all planted: "Tick the spots you have planted."
6. Everything planted: "See this week's jobs."

Signed-out gardeners see "Sign in to save your garden" at the saving point; they can still explore every step.

## Phases

### Phase 1: Garden screen (this build)
- Replace the three button rows on the garden plan (Mark plant spots / My garden layout / Planted plants, Garden actions, and the Tools menu) with the step row, next-action line and per-step helpers.
- Keep the existing pop-ups; a helper opens the same pop-up it opens today.
- When a pop-up task is finished (for example all jobs ticked), its footer offers "Next: ..." to go straight to the following action.
- Update the Help page to describe the four steps.

### Phase 2: Getting into the garden
- My First Garden and the Garden Planner questions show the same step row with "1 Plan" active, so the journey looks continuous from the first screen.
- 10 × 10 gets a "Use this in my garden plan" button into step 1.

### Phase 3: Care
- "This week's jobs" opens from step 4 and uses the gardener's chosen growing zone instead of always assuming Zone 8.
- Its jobs come from the saved garden's planted spots, in simple words.

### Phase 4: Help, Profile and Music
- Help is grouped under the same four step names.
- Profile shows "Continue my garden" with the current step and next action.
- The music page keeps its extras and gains the same "Continue my garden" button.

Each phase is built and checked on phone and desktop before the next begins.

## Not changing

Plant choices, sorting rules, counts, measurements, saved gardens, photos, notes, sign-in, the dark look, and the Home / Help / Sign In buttons.

## Technical details

- New pure module `src/lib/gardenJourney.ts`: step list, helpers per step, and `nextGardenAction(state)` taking bed validity, saved/unsaved signature, jobs ticked, mark count and planted count; unit-tested with one test per rule above.
- New `src/components/crop-oracle/GardenJourneyBar.tsx` (step row, `aria-current="step"`, 44px targets) rendered inside `.scene-workspace` in `CropOracle.tsx` step 3, replacing the header button group and the `Garden actions` nav (currently lines ~2156-2190). Selected step kept in the URL as `?step=` beside the existing `?task=` and `?place=`.
- Helpers call the existing `setSceneTask` / `setActiveToolPanel`; no new dialogs, `TaskDialog` stays single.
- Jobs ticks are currently in-memory (`beforeJobs`, reset on leaving step 3); the next-action rule treats them as session state and this plan does not add saving for them.
- Phase 3: `WeeklyTasks.tsx` has `hardinessZone` fixed at 8 and reads `saved_recipes` / `bed_plantings`; it will take the zone from the saved plan and planted spots through the existing `garden-bed-settings` function (read only, no schema change expected). `/weekly-tasks` joins `PAGES_WITH_TOP_ROW` with `PageHeader`.
- Phase 4: shared `ContinueGardenButton` using `nextGardenAction`; floating extras rules stay in `floatingExtras.ts`.
- Walkthrough checks with simulated saving at 390px and desktop; existing tests kept passing.

## Optional ideas

- Save the before-planting ticks so step 2 stays ticked after a reload.
- A small celebration when all four steps are done.
