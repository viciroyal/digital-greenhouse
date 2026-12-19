# Bed size and seed shopping estimates

## Goal
Help a child and grown-up answer: “How much room do we have? How many plants fit? How many seeds should we plan for?”

Use one shared bed size and the spacing of plants shown in the garden plan. Show the same results in Before planting and Start my seeds.

## Your choices
- Several plant types can share one bed. Divide its width into equal strips for the selected plant types; each strip runs the full bed length.
- Show each plant’s count and a combined estimate for that bed. Do not give every plant the whole bed and add those counts together.
- Count one seed per planting spot. Do not automatically add extra seeds or assume a sprouting rate.
- Tell families to check seed-packet directions and decide on extras with a grown-up.

## 1. Choose the bed size
Add “My garden bed size” at the beginning of Before planting on the plan page.

- Large preset buttons: 4 × 4 feet, 4 × 8 feet, and 10 × 10 feet, plus “My own size.”
- Custom inputs: “Bed width in feet” and “Bed length in feet,” with “Ask a grown-up to help measure.”
- Start with no size selected; never present an assumed bed size as the family’s measurement.
- Explain: “Measure the space you can plant in. Do not include paths.”
- Use the plants currently shown in the plan as the initial selection. Let families include or leave out individual plant types for this bed without changing the plan’s plant choices.
- Support multiple plants of each selected type; a plan card represents a plant type, not one physical plant.
- This release estimates one bed at a time. Families can change the size and selection to estimate another bed; it is not a multiple-bed inventory.

## 2. Show what fits before planting
Below the picker, show readable cards for the selected plant types:
- Plant name.
- “Your section” with its estimated width and full bed length.
- “Space between plants” using the plan’s spacing.
- “About N plants fit.”
- “Plan for N seeds” when the family chooses to start that plant from seed.

Show combined totals for planting spots and seed-started plants, clearly separating small plants and other planting material.

- Add a simple per-plant choice: “Seeds” or “Small plants / other starts.” Do not infer seed buying from a transplant label: seedlings can be home-grown or purchased.
- Leave seed quantities unconfirmed until that choice is made. Show “Choose how you will start this plant” rather than silently treating every crop as seed-grown.
- For trees, fungi, or crops whose notes identify cloves, slips, or other starts, show grown-up guidance and do not automatically recommend seeds.
- Missing or unclear spacing: “Ask a grown-up to check spacing.” Allow a positive spacing value in inches for this estimate only; do not modify the plant library.
- If a strip is too narrow, show “This section is too small at this spacing. Try fewer plant types or a bigger bed.” Never round up to force a plant to fit.
- Exclude unknown counts from totals and label totals as partial until all selected plants have confirmed spacing.

Keep the existing five-job checklist underneath. Bed estimates do not tick jobs automatically or claim it is safe to plant today.

## 3. Use the same calculator in Start my seeds
Place the shared picker and results above the seed shopping list, outside grown-up details.

- Changing bed size, plant selection, spacing overrides, or starting choice here updates Before planting too.
- Closing the tool retains these settings while the current plan stays open.
- Replace the generic seed amount with per-plant seed counts and a combined seed estimate when confirmed.
- Keep all six supply checkboxes and their current close/reset behavior.
- If a confirmed seed amount changes, clear the seed-packets checkmark so an old shopping check does not approve a new quantity. Leave unrelated supply checks alone.
- Replace the current “does not yet count planting spots” explanation with the new estimate guidance.

Always show: “This counts one seed per planting spot. Some seeds do not sprout, and some packets tell you to sow more. Check the packet and choose extras with a grown-up.”

Do not calculate packet counts without knowing how many seeds are in each packet. Show “Check seeds per packet before buying.”

## 4. Estimate rules and safety
- Use inches internally, converting bed dimensions from feet.
- Split bed width equally among distinct selected plant types; do not count duplicate plan entries twice.
- For spacing s, strip width w, and bed length l, planting spots = floor(w / s) × floor(l / s).
- This is a simple grid estimate reserving half the spacing at each edge of a strip. Round down whole plants only.
- Use the same spacing across and along a strip because the current crop type exposes one spacing field, not separate row spacing. Explain that packet row spacing can differ and a grown-up must check it.
- For a clear numeric spacing range, use its larger value and show that choice. Reject ambiguous text rather than extracting a misleading first number.
- Validate finite, positive dimensions and spacing. Empty, zero, negative, or invalid inputs show guidance, not stale totals, infinity, or negative counts.
- Equal strips are a planning aid, not proof that plants are compatible or a precise mixed-bed layout. Do not present the grid as a food-forest tree-spacing recommendation.

## Technical details
- Create one pure estimate helper and one shared calculator view under the existing garden-tool structure.
- Keep current-plan bed settings in CropOracle and pass them, current visible plan crops, and derived estimates to BeforePlantingChecklist and GardenToolLesson/GardenShoppingList.
- Match the actual plant cards shown for Simple/More garden choices and Food Forest. Confirm that rendering path before wiring estimates; do not include hidden plan crops.
- Reconcile selection by crop ID when plants change. Retain unchanged plant settings, remove outdated ones, and include new visible plants using the initial-selection rule.
- Reset calculator settings when starting a new plan. Clearly state that bed settings are not saved across reloads or included in saved plans in this release. Do not introduce browser storage or change saved-plan data.
- No table, migration, account, crop-selection, or pricing changes.
- Keep the shared page layout, dark theme, and 44-pixel controls.

## Verification
Add and run focused tests for:
- One 4 × 4-foot bed, one plant at 12-inch spacing: 16 spots; 16 seeds only when Seeds is selected.
- The same bed with two equal strips and 12-inch spacing: 8 spots per type, 16 total, not 32.
- Mixed spacing, fractional dimensions, duplicate crops, and strips too narrow to fit a plant.
- Spacing ranges, missing/ambiguous spacing, invalid dimensions, and partial totals.
- No automatic extra seeds; small plants/other starts excluded from seed totals.
- Plan and seed tool stay in sync; plant changes reconcile selections; a new plan resets settings.
- Changed seed quantities clear only the seed-packets checkmark.

Walk through the plan and seed tool at 390-pixel phone width and 1280 × 1800 desktop size. Check presets, custom size, multiple plant types, starting choices, unknown spacing, completion controls, tool return, keyboard use, readable cards, and no sideways scrolling. Confirm the latest app checks are clean.

Update Help with a short description of bed estimates, equal sections, and the one-seed-per-spot limitation.
