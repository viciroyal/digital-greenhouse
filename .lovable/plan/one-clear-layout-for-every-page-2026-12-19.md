# One clear layout for every page

## Goal

Every page reads the same way from top to bottom, so a 7–9-year-old always knows where they are, what to do now, and which button comes next.

```text
+--------------------------------------------------+
| <- Back      Page name        Home  Help  Sign In |   same on every page
+--------------------------------------------------+
|            One short line: what this page is for  |
|                                                   |
|            Step 2 of 4  (when the page has steps) |
|                                                   |
|            The one thing to do now                |
|                                                   |
|            [ Back ]              [ Next ]         |   always in the same place
|                                                   |
|            More things (closed until tapped)      |
+--------------------------------------------------+
```

## Your choices

- The Home, Help and Sign In / Profile buttons stay as floating buttons, lined up neatly.
- Music player, growth seed, discovery hints and the two logos show on Home and the music page only. They are hidden on the Garden Planner, the garden plan, 10 × 10, Help and Profile.
- All pages are covered: Home, Garden Planner and plan page, 10 × 10, Help, music page, Profile.

## First step: finish the before-planting to-do list

The to-do list is on the plan page but its check is still open. Before any layout work: tick, untick, finish and reset it on phone and desktop, and run the garden tests.

## What changes on every page

1. **One top row.** Back on the left, page name in the middle, Home / Help / Sign In on the right, all the same size and at the same height. On phones the three buttons sit in a single row under the page name instead of on top of it.
2. **One reading width.** Text and cards sit in one centered column with the same side space on every page.
3. **One text scale.** Page name, section heading, body text and small note each get one size; nothing a child must read is smaller than body text.
4. **One spacing rhythm.** Same gap between sections and between cards everywhere.
5. **Main button in the same place.** Next / Done is always the large button at the bottom right of the step, Back at the bottom left.
6. **Nothing covers content.** The large empty space added under pages to dodge the floating extras is removed where the extras are now hidden.

## Page by page

### Home (My First Garden)
- Page name and purpose line at the top, step counter, the question, then Back / Next.
- Growth seed top-left under the top row; logos bottom-left; music bottom-right; discovery hint above the logos rather than across the middle, so none of them sit over Next on phones.
- "More tools for grown-ups" stays at the bottom of the results.

### Garden Planner (the questions)
- Same top row and step layout as Home. No floating extras.

### Garden plan page
- Remove its separate top bar; use the shared top row. Its Back goes to the previous planner step instead of the music page.
- Reorder into five clear sections, each with a heading:
  1. **Your Garden Plan** – the plants, with Keep / Change buttons.
  2. **Before planting** – the to-do list.
  3. **Garden tools** – the eight tool buttons in an even grid.
  4. **What to do next** – the two-week jobs (moved down from the very top).
  5. **For grown-ups** – growing zone, print, saved plans, music and garden learning, closed until tapped.
- A short "Jump to" row under the title links to those five sections.
- Opening a tool shows only that tool with its Back button, then returns to the same spot.
- The music player no longer appears in the middle of this page.

### 10 × 10
- Shared top row, one-line intro, then in order: sunshine choice, what to plant, what to buy (for grown-ups), growing zone (for grown-ups).

### Help
- Shared top row. "Export PDF" moves out of the top row to a button under the title, so it no longer sits under the Help button.
- "Start here" stays first and open; other sections stay closed.

### Music page
- Shared floating buttons only; the page design itself is not changed. Extras tidied to the same corners as Home.

### Profile
- Its own floating Back button is replaced by the shared top row. Content order unchanged.

## Not changing

Wording, plant lists, garden rules, saved plans, sign-in, discovery progress, colors, logos, the music itself, and the eight tools' content.

## Optional ideas

- A "You are here" dot row on the plan page showing which section is on screen.

## Technical details

- New shared `PageHeader` (back, title, optional step text) and `PageShell` (width, padding, spacing) in `src/components/layout/`; used by `FirstGarden.tsx`, `StudioIntake.tsx`, `CropOracle.tsx`, `TenByTen.tsx`, `UserGuide.tsx`, `Profile.tsx`.
- `GlobalNav.tsx`: drop the `/crop-oracle` `top-16` offset once the fixed bar at `CropOracle.tsx:1221` is removed; render inside the header row rather than overlapping it on small screens.
- `App.tsx`: one route list (Home `/`, music `/stage`) decides where `MiniMusicPlayer`, `SeedGrowthIndicator`, `DiscoveryHint` and `SovereignEmblemLink` render; remove the `/crop-oracle` in-flow branch in `MiniMusicPlayer.tsx`. Discovery events still fire on hidden pages so progress keeps counting.
- Remove the duplicate `/crop-oracle` route in `App.tsx`.
- `CropOracle.tsx`: move `<TwoWeekDashboard />` below the tool grid, add section ids and `scroll-margin`, replace `pb-36`/`pb-56` padding hacks; update `.garden-plain-page > .fixed` rules in `src/index.css` that target the removed bar.
- Shared type and spacing classes in `src/index.css` rather than per-page inline sizes.
- Tests: extras render only on `/` and `/stage`; plan page sections appear in the stated order. Existing garden tests must still pass.
- Checks at 390×844 and 1280×1800 on every page: top row aligned, no sideways scroll, nothing over Next, 44px buttons, tools open and return correctly, signed-in Profile view.
