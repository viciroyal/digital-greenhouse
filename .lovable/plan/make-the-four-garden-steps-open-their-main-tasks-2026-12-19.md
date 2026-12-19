# Make the four garden steps open their main tasks

## Goal

Make **Plan**, **Get ready**, **Plant**, and **Care** useful with one tap. Each step should open its main gardening task immediately instead of only changing the small shortcut buttons near the bottom.

## Step actions

On the advanced garden page, tapping a step will both select it and open its main task:

| Step | Main task opened |
| --- | --- |
| **1 Plan** | **Your bed settings**, where the child chooses the bed size, checks plant spacing, and saves the bed |
| **2 Get ready** | **Before planting**, with its practical preparation jobs |
| **3 Plant** | **Your bed, row by row**, with **Mark plant spots**, **Which plants go where**, and **Planted plants** |
| **4 Care** | **This week's jobs**, with the care jobs and planted-plant history |

This matches the existing **Next** actions for these stages. The step buttons will become direct routes into real tasks, not category tabs that require another tap.

## Keep the journey understandable

- Keep the four numbered steps, their short descriptions, completion ticks, and the selected-step highlight.
- Update the selected step in the page address as it does now, so the journey state remains consistent.
- Keep the small step-specific shortcut buttons and **More tools** available after the pop-up closes.
- Tapping the already-selected step must still open its main task.
- The garden picture remains behind the pop-up; closing the task returns the child to the same selected step.
- The separate **Next** button keeps its current smart behavior, including asking for a saved bed size before later tasks need it.
- On pages without working task handlers, keep the existing informative step bar rather than adding controls that do nothing.

## Technical scope

Main files:
- `src/pages/CropOracle.tsx` — make the existing `onSelect` handler select the step and run the matching main action using the existing task-opening and weekly-jobs navigation functions.
- `src/components/GardenJourneyBar.tsx` — only if a small labeling or interaction adjustment is needed; preserve its shared interface for other pages.
- Relevant journey or scene interaction tests — cover all four direct actions, including repeated selection of the active step.

Reuse the existing bed-settings, preparation-jobs, bed-detail, and weekly-jobs destinations. Do not add another pop-up, duplicate the task content, or create a second journey state.

No database, sign-in, saving, crop-selection, spacing, planted-record, or discovery-rule changes. Keep all existing tools, URLs, pictures, music, and device/account storage behavior unchanged.

## Verification

- On the advanced garden page, tap each of the four steps and confirm the correct main task opens: bed settings, preparation jobs, bed details, and weekly jobs.
- Close each task and confirm the corresponding step remains selected and its useful shortcuts remain available.
- Tap an already-selected step and confirm its task opens again.
- Confirm **Next** still chooses the appropriate unfinished action and does not bypass required bed information.
- Repeat the walkthrough at the current tablet size, a 390-pixel phone size, and a 1280-pixel desktop size; check readable controls and no blocked or overflowing pop-ups.
- Run the relevant tests and confirm the latest app checks are clear.
