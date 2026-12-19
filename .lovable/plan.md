# Child-friendly Plants that help with bugs

## Goal
Rewrite this one tool for ages 7–9. A child should be able to find a plant, understand how it might help, and choose a simple garden activity with a grown-up.

## What will change

### 1. Plain names and honest explanations
- Keep the title **Plants that help with bugs**.
- Replace the technical group headings with **Herbs with strong smells**, **Plants to explore for garden protection**, and **Flowers and other helpers**. Explain each group in one short sentence.
- Use each plant’s common name as the main heading. Keep variety names and specialist names under **For grown-ups — plant details** rather than deleting useful identification information.
- Give every plant a short **How it helps** sentence. Check the actual plant notes before writing these descriptions; use verified plant-specific information where available.
- Do not infer that a plant repels insects from labels such as “Sentinel,” a category, or a mention of a bug alone. Where information is missing, say **Ask a grown-up to learn how this plant helps.**
- Distinguish attracting helpful insects from discouraging plant-eating bugs. Deer and rabbits are animals, not bugs.
- Say **Some bugs help our garden. Helper plants do not keep every bug away.** Avoid promises about mosquito protection, pest control, or food safety.

### 2. A practical layout
- Replace the dense rows and small badges with spacious plant cards: a large group icon, plant name, one short explanation, and one simple activity.
- Use activities such as **Look for insects visiting the flowers. Watch without touching.** Only suggest a plant-specific activity when the information supports it.
- Show a few cards per group first, with a large **See more plants** button so the list is not overwhelming. Keep every currently eligible plant accessible.
- Use readable text, wrapped plant names, and buttons at least 44 pixels tall. Stack cards on phones and use a small grid on larger screens.
- Replace **species** with **plants**, technical role badges with plain descriptions, and the “aromatic layers” meter with a simple **Already in your garden** label on matching plants.
- Provide a friendly empty message: **No helper plants in this group yet. Try another group.**

### 3. Clear instructions without accidental changes
- Update only this tool’s lesson to: **Look at the plants. Read how each one may help. Pick one to learn about with a grown-up.**
- Replace this tool’s generic technical warning with **Ask a grown-up before touching or tasting a plant. Watch insects without touching them.** Keep the existing warnings for other tools unchanged.
- Use an explicit **Learn about [plant]** control to open details, rather than making an entire row look like it changes the plan.
- The planner currently does not pass a plant-change action to this tool. Keep it as a learning tool; do not add plant swapping or imply that viewing details adds a plant.
- Preserve the existing selected-group filtering, garden membership checks, routes, music features, and all other tools.

## Technical details
- Main changes: `src/components/crop-oracle/ScentCorridorPanel.tsx` and the scent-specific instructions/warning in `GardenToolLesson.tsx`.
- Add a small helper beside the panel if needed for display names and evidence-based descriptions. Keep crop IDs and source names unchanged.
- Read the relevant crop notes during implementation before assigning plant-specific benefits. No database schema changes or new AI calls.
- Keep the existing botanical classification/filtering separate from the child-facing explanations so specialist role labels do not become unsupported claims.

## Checks
- Add tests for safe fallback descriptions, no pest-control claim based only on a role or keyword, preserving plant identification, and existing garden membership/filtering if touched.
- Check the tool at 390-pixel phone size and 1280-pixel desktop size: group controls, See more, plant details, Back to my garden plan, long names, and empty groups.
- Check that the tool remains readable beside Home, Help, the music player, and bottom-left logos.
- Run the relevant existing garden tests and confirm the latest app checks are clear.

## Not included
Changes to the other seven tools, new plant-selection rules, pictures generated for individual plants, or automatic pest-control recommendations.
