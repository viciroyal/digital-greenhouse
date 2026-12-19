# Simple plant neighbors, planting guidance, and garden plan

## Goal
Make these two tools and the surrounding plan understandable for ages 7–9. Children should know what to tap, what the result means, and when to ask a grown-up.

## 1. Choose plant neighbors

Keep the title. Replace the dense list with readable, numbered plant-space cards and three instructions:
1. Tap **Choose a plant** in an empty space.
2. Search for a plant you like.
3. Read the neighbor note together. Ask a grown-up to check sunlight, water, and room to grow.

Changes:
- **Add crop** → **Choose a plant**; **0/3 filled** → **0 of 3 plants chosen**; search label → **Find a plant**, with **Type a plant name** as the hint.
- Clearly name the space being edited. Show search choices near that space, rather than below the entire list.
- Give every chosen plant visible **Change plant** and **Remove plant** buttons. Keep **Remove plant space** separate and clearly explain that it removes the whole space.
- Keep **Add plant space**, with a short explanation of the existing 2–13 space limit. Start with three spaces as before.
- Add labeled **Move up** and **Move down** controls so dragging is not required. Preserve reordering and disable moves at the ends.
- Replace technical category and music badges with optional **For grown-ups — plant details**, preserving full plant identification.
- Use the existing companion check consistently for both search suggestions and chosen plants. Say **Our garden notes list this as a neighbor for [plant]** only when that check finds a match. Otherwise say **We do not have a neighbor note for this pair yet.** Neither message promises successful growth.
- Explain the existing filtering: **Some plants are left out because our notes say they may not grow well with your choices.** Keep the current conflict rules, duplicate prevention, companion-first ordering, search matching, and result limit unchanged.
- Friendly empty search: **No plants found. Try another name. Some choices may be hidden to avoid poor neighbors.**
- Say **This is a practice list. It does not change your garden plan.** The tool currently holds its own selections; do not add saving or a plan handoff.

## 2. When to plant

Keep the title and use three instructions:
1. Find your plant.
2. Read when to plant and how to start.
3. Check the seed packet and weather with a grown-up.

Each plant gets a spacious card with:
- Its common name, with full identification retained where useful.
- **When to plant:** use existing zone-aware windows when a growing zone is selected. Without a zone, say **Planting seasons**, not “months,” and show the supplied seasons. Do not invent local dates or convert a general season into a precise recommendation.
- **How to start:** **Put seeds in the soil outside**, **Start indoors, then move the small plants outside with a grown-up**, or an honest unknown-method message. Do not treat a missing method as proof that either method is suitable.
- **When it may be ready:** show a child-friendly approximate duration alongside the original day count when helpful. For example, 60 days → **About 2 months (60 days)**; 365 days → **About 1 year (365 days)**. Small durations remain in days. Keep the underlying harvest values unchanged and clearly say timing varies.
- Missing season or harvest information → **Not listed. Check the seed packet with a grown-up.**

Move repeated cautions into one clear introduction. These are estimates, not a promise that it is safe to plant today.

Keep the detailed chart collapsed under **For grown-ups — estimated calendar**. Replace its labels:
- CROP → **Plant**
- DIRECT SOW → **Plant seeds outside**
- TRANSPLANT → **Move small plants outside**
- SEED START → **Start seeds indoors**
- HARVEST → **May be ready to pick**
- NOW → **This month**

Remove music-role nicknames from the child-facing calendar. Keep the chart’s existing month mapping and timing calculations; explain that it is a general estimate, not a local forecast or a plant-specific guarantee. Make the chart readable and horizontally scrollable without making the whole phone page scroll sideways.

## 3. Garden plan labels

Use plain wording throughout the default plain-words view, including search, change-plant suggestions, hints, messages, and saved-plan controls:

| Current wording | Child-friendly wording |
| --- | --- |
| Your … Recipe | Your Garden Plan, with selected plant groups underneath |
| CHOOSE YOUR STAR CROP / STAR | Choose your main plant / Your main plant |
| Search the full registry | Find a plant by name |
| Rotate new crops into slots | Try different plants. Plants you keep will stay. |
| locked | kept |
| SWAP / TAP TO SWAP | Choose this plant |
| TAP A SLOT FIRST | First tap Change this plant |
| No match in registry | No plant found. Try another name. |
| SEASON SYNC | Plants sharing a planting season |
| IN SEASON / OFF SEASON | Listed for this season / Check another planting season |
| START OVER | Start a new plan |
| MY RECIPES / DELETE | My saved garden plans / Delete plan |

Practical details:
- Explain that sharing a season is not an overall compatibility score or proof that planting is safe today. Keep the existing score calculation, and put its percentage and detailed breakdown under grown-up information.
- Show spacing as **Leave [value] inches between plants** instead of a quotation mark. Preserve ranges and source values.
- Reuse the readable harvest-duration wording from When to plant.
- Replace specialist growth labels, “Trellis,” and height abbreviations with short explanations such as **Needs something to climb** and **About [value] feet tall**. Keep unknown or unusual types honest, with source details available to grown-ups.
- Explain the growing-zone controls as **Where do you live? Ask a grown-up to help**; keep USDA numbers, state choices, frost estimates, and filtering available under grown-up details.
- Replace role hints such as “headliner,” “nitrogen-fixer,” and pest-control promises with simple descriptions. Treat assigned roles as plan groupings, not proof that a particular plant supplies that benefit. Keep medicinal plants and fungi clearly marked for grown-up help.
- Show important instructions on the page, not only in hover hints. Keep full plant names and identification available.
- Keep the optional music-words experience; do not remove music features or alter its calculations.

## Technical scope

Main files:
- `src/components/crop-oracle/CustomPairingPanel.tsx`
- `src/components/crop-oracle/PlantingCalendar.tsx`
- `src/components/crop-oracle/GardenToolLesson.tsx` — only the pairing/calendar lessons and their specific warnings
- `src/pages/CropOracle.tsx`
- `src/pages/UserGuide.tsx` — update the two tool descriptions and plan-control wording

Add a small shared display helper if needed for duration, units, and plain labels. Read shared growth/weather display code before touching it; prefer an explicit plain-word option for this planner rather than changing unrelated screens.

No database changes. Preserve crop selection, climate filtering, season calculations, save/delete behavior, print behavior, routes, discovery progress, the bug-helper rewrite, other tools, logos, and music playback. Moving controls or details must not change the underlying settings.

## Verification

- Tests for duration examples (60 and 365 days), unknown information, existing season/window behavior, and companion-note consistency.
- Interaction tests for choose/change/remove plant, add/remove space limits, duplicate prevention, conflict filtering, and move-up/down order.
- Walk through both tools and the plan on a 390-pixel phone and 1280-pixel desktop. Include long names, empty search results, no growing zone, selected growing zone, three-plant and seven-plant plans, and Food Forest labels.
- Check labeled controls are at least 44 pixels tall, no sideways page overflow, and important actions are not hidden under Home, Help, music, discovery hints, or logos.
- Run relevant garden tests and confirm the latest app checks are clear. Verify saved-plan wording with an available signed-in session; if no session is available, report that limitation without creating or deleting real saved plans.
