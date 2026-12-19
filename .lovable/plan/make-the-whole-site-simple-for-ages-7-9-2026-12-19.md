# Make the whole site simple for ages 7–9

## Purpose and vision

- Purpose: Help anyone grow food, one simple step at a time.
- Vision: Children and families learn to care for plants together.
- One promise shown on every starting screen: "Pick your space. Pick your sunshine. Pick what you like. See your garden."

The simple wording becomes the starting experience for everyone, across My First Garden and the advanced tools. Music, artwork, the bottom-left logos, the Growth Journal and the 10 × 10 planting choices stay as they are.

## What changes

### 1. My First Garden (home page)
- Add the purpose line under the title so a child knows what the page is for.
- Rewrite each question as a short sentence a 7–9 year old can read:
  - "Where will your garden live?" (Window, Porch, Garden Box, Big Yard)
  - "How much sunshine does it get?" (Lots of Sun, Some Sun, Mostly Shade)
  - "What do you want to grow?" (Salad, Dinner Veggies, Herbs and Tea, Flowers) with "Pick as many as you like"
  - "Where do you live?" with a small note: "Ask a grown-up to help."
- Bigger picture buttons: larger icons, larger labels, at least 64px tall, with the small helper line kept as an example ("Lettuce, tomatoes, cucumbers").
- Replace the tiny grey helper text with readable text; nothing a child must read is smaller than body size.
- One large "Next" button and a clear "Back" button on every step; a step counter in words ("Step 2 of 4") beside the dots.
- Results page: lead with "Your Garden!" and the plants as picture cards; move the email sign-up and shopping details into a "For grown-ups" section below.
- Rename "Skip to Advanced Studio" to "More tools for grown-ups".

### 2. Advanced intake (the four-step wizard)
- Header changes from "ADVANCED STUDIO" to "Garden Planner" with the sub-line "More choices for bigger gardens."
- Same question wording, button size and Next/Back pattern as My First Garden, so both feel like one app.
- "PRO" badges become "Bigger garden"; descriptions become plain ("A covered tunnel that keeps plants warm").
- The seven crop choices keep their names but drop the frequency numbers from this screen.

### 3. Advanced planner (Crop Oracle)
- Plain words become the starting setting; the musical wording stays available through the existing switch, relabelled "Plain words / Music words".
- Step headings become "Step 1 — Your Space", "Step 2 — What You Want to Grow", "Step 3 — Your Garden Plan".
- No change to how crops are chosen, saved or printed.

### 4. 10 × 10 page
- Add a one-line intro: "A garden the size of a small room. Here is what to plant."
- "Choose Your Sun Exposure" becomes "How much sunshine?"; "Soil Materials" becomes "What to buy (for grown-ups)".
- Crop lists, spacing, plant counts and prices are untouched.

### 5. Top buttons on every page
- "Guide" becomes "Help" and "Sign In" stays, both with labels visible on phones too and a larger tap area.
- Add a "Home" button that returns to My First Garden.

### 6. User Guide
- Add a short "Start here" section at the top with the purpose, the vision and the four steps in child-level language. Existing sections remain below.

## What stays the same
- All routes, saved data, sign-in, the discovery/Growth Journal system and the crop logic.
- The dark garden look, fonts used for titles, music player and logos.
- The Stage page content beyond the shared top buttons.

## Technical details
- Files: `src/pages/FirstGarden.tsx`, `src/pages/StudioIntake.tsx`, `src/pages/CropOracle.tsx` (step headings, toggle label, `plainMode` initial value `false` → `true`), `src/pages/TenByTen.tsx`, `src/components/GlobalNav.tsx`, `src/pages/UserGuide.tsx`.
- Copy lives in the existing option arrays (`SPACE_OPTIONS`, `SUN_OPTIONS`, `GOAL_OPTIONS`, `stepTitles`); option ids are unchanged so the handoff to the planner and the results logic keep working.
- Replace `text-xs font-mono` helper text on the two wizards with `text-base`; option buttons get `min-h-16`, icons `w-8 h-8`.
- GlobalNav keeps `pointer-events-none` on the container and `pointer-events-auto` on buttons; remove `hidden sm:inline` from labels and add a Home button using `useNavigate('/')`.
- No database changes.
- Check in the browser at phone and desktop widths: walk My First Garden to results, then the grown-up tools into the planner, and confirm top buttons do not cover the seed indicator.

## Optional ideas
- A "Read to me" button that speaks each question aloud.
- A sticker reward when a child finishes their first garden.
