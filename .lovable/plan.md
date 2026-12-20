# A calm, predictable garden guide for autistic children

## The promise

Every screen is still, quiet and laid out the same way. Each lesson follows one routine:

```text
1 Story        Where this way of farming comes from
2 First        One small thing to do on the screen
3 Then         One real job in the garden, away from the screen
4 Tick         Come back and tick it. The same "What happens next" line follows.
```

This applies to everyone on the whole site. There is no switch to turn it on.

## What families will see

### 1. Calm screens
- Nothing moves on its own: no drifting, pulsing, twinkling, bouncing or spinning decorations on family pages. Things only change when a child presses something.
- No sound unless a child presses a sound button. Music never starts by itself, and celebration sounds are removed from family pages.
- Finishing a job shows a still tick and one short sentence ("Done. Well done.") in the same place every time, instead of a pop-up message that appears and vanishes.
- The moving growth seed, the discovery hints and the music player stop floating over the home and stage pages. Progress still counts; it is shown as a still line in My garden. Music stays reachable from its own page.
- Loading shows a still "Getting your garden ready" card.

### 2. Pictures with words
- Every button has one simple picture and one or two words, always together. No picture-only and no word-only buttons.
- One picture always means one thing across the site (for example the same picture for "Plan" everywhere).
- The four garden steps get a picture each: Plan, Get ready, Plant, Care. The step in use is shown by a thick outline and the word "Now", not by colour alone.
- Wording is literal. Sayings and playful names are replaced with what the button really does ("Open my jobs", not a nickname).

### 3. Read it to me
- A "Read it to me" button sits in the same corner of every page and every pop-up.
- It reads the heading and the main words of that screen in a steady voice, and its label changes to "Stop reading" while it speaks.
- It never starts by itself, and it stops when the child leaves the screen or closes the pop-up.
- If the device has no voice, the button is not shown.

### 4. First, then
- Every garden screen and pop-up opens with the same two boxes: "First: …" and "Then: …", each with its picture.
- The existing "Next" line becomes this First/Then card, so there is only one place that says what to do.
- Each pop-up ends with the same closing line: "What happens next: …", so closing a pop-up is never a surprise.

### 5. Hands in the soil
- Each of the four steps gets a "Go and do it" card: one real garden job, what to bring, and "Come back and tick it".
- Jobs that need a grown-up keep the existing "Grown-up help needed" label, now with its own picture.
- Jobs are short and concrete (one action each), with a touch or mess warning where it helps ("Soil can feel wet and crumbly. Gloves are okay.").

### 6. Stories and cultures first
- Each garden tool opens with a short story card from the existing farming methods list: the name, where it comes from, and one sentence. Then the job follows.
- The card keeps the existing source link and the existing rule: living traditions, modern methods and evidence stay clearly separated, and nothing is shown as a quotation unless it is one.

### 7. Same routine every visit
- Home always opens with the same three things in the same order: "Today's garden routine" (First/Then card), the four steps, and My garden.
- Buttons, the Home / Help / My garden row, Read it to me and Close stay in the same places on every page.
- A pop-up always has the same order: story, First/Then, the job, What happens next, Close.
- Nothing is removed without notice: when a step is finished it stays visible with a tick.

## Order of work

1. Review every family page (Home, Stage, My First Garden plan, Studio Intake, Garden plan, 10 × 10, This week's jobs, Help, My garden, Crop library) and list each thing that moves, plays sound or appears by itself. This confirms exactly what to still.
2. Calm screens across the site.
3. The shared First/Then card, step pictures and the fixed pop-up order.
4. Read it to me.
5. Story cards and "Go and do it" cards on each tool and step.
6. Home routine and wording pass.
7. Update Help with a short "How this app works" page for grown-ups, and save the rules so later changes keep them.
8. Check on phone, tablet and desktop.

## What stays the same

Saved gardens, bed sizes, marks, planted ticks, photos, notes, device saving, optional sign-in, the four-step journey and its one-tap behaviour, and the fresh light look.

## Technical details

- Motion: one site-wide calm rule in `src/index.css` that removes animation and long transitions for everyone (today that block only applies when the device asks for reduced motion), plus a top-level `MotionConfig reducedMotion="always"` for framer-motion. Then remove infinite/looping animations from the family-page components found in step 1 rather than only overriding them.
- Sound: confirm in step 1 which audio code is reachable from family pages (`AudioBiomeProvider`, `MiniMusicPlayer`, celebration tones) and require a button press for all of it. `src/lib/floatingExtras.ts` remains the only place that decides floating extras; its page list becomes empty, and `SeedGrowthIndicator` stays mounted but renders nothing visible.
- Toasts on family pages are replaced by an inline status line with `role="status"`; error messages stay visible until dismissed.
- Read it to me: the browser's built-in speech (`speechSynthesis`), no backend and no cost. New `src/lib/readAloud.ts` (pure text collection + start/stop) and `ReadAloudButton`, placed in `PageHeader` and `TaskDialog`. No speech code exists in the project today.
- First/Then: `nextGardenAction` in `src/lib/gardenJourney.ts` gains a `then` text for each state; `GardenJourneyNext` renders the two boxes. Step pictures and the "Go and do it" job are added to `JOURNEY_STEPS` so the journey rules stay in one file.
- Stories: `GARDEN_TOOL_LESSONS` gains a method id per tool pointing into `src/data/farmingMethods.ts`; `TaskDialog` gets optional `story` and `whatNext` slots so the order is enforced in one component.
- Pictures: one map of action → lucide icon in a single file, used by `NavButtons`, the journey bar and scene buttons.
- Tests: First/Then text for each journey state, every step and tool having a picture and a story id that exists, read-aloud text collection, and floating extras being off on all pages.
- AGENTS.md: one rule for the calm defaults and one for the fixed pop-up order.

## Optional ideas

- A choice of reading speed (slow / normal) in My garden.
- A printable picture schedule of the four steps.
- A "Quiet break" button that shows a plain still screen.
