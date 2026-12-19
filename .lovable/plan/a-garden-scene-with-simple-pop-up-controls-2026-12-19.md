# A garden scene with simple pop-up controls

## Goal
Make the garden the main view, not a long list of settings. Show one task at a time. Keep the experience clear for ages 7–9, with readable text and large controls.

The chosen direction is **Picture with pop-up controls**: the garden fills the available screen, and an action opens a single pop-up. Closing it returns to the garden.

## What changes
The plan page currently stacks plant cards, a saved-bed diagram, a bed calculator, the before-planting checklist, tools, weather, and grown-up notes. Its “Jump to” buttons scroll between those sections. Replace that stacked reading flow with a garden workspace.

Keep the existing shared page header. Keep music, growth tracking, discovery hints, and logos off planning pages, as previously chosen.

## 1. Make the garden the home of the plan
- Fit the garden scene between the shared header and a compact action area using the available screen height.
- Show the saved bed diagram as the main picture, with its size and a short saved/unsaved status.
- Keep numbered strips and planting spots. Move the long plant list, measuring instructions, and explanations into pop-ups.
- Keep Zoom in, Zoom out, and Show whole bed near the picture, without covering it.
- Before a bed is saved, show a clear setup state: “Choose your bed size to make your garden picture.” Offer Bed size and Plants; do not invent positions or label an unsaved estimate as saved.
- Keep the last saved picture while settings are being changed. A successful save updates it; a failed save leaves it unchanged and shows the retry message.

```text
Shared header: Back | Your Garden | Home · Help · Sign In

Bed size · Saved / Changes to save

                  GARDEN PICTURE
             numbered strips and spots

             Zoom in · Zoom out · Fit

      Plants · Bed size · Jobs · Tools · More
                 Save bed settings
```

## 2. One pop-up at a time
Use the same simple pop-up frame throughout planning:
- A clear title and one short instruction.
- A visible Close or Back button and a stable action area.
- A bounded content area: only the selected task scrolls when needed, not the entire garden page.
- On phones, use a nearly full-screen pop-up with safe space for device controls and the keyboard. Closing it reveals the garden again.
- On larger screens, center a spacious pop-up with some garden visible around it.
- Avoid pop-ups inside pop-ups. A plant search or a selected tool replaces the content of the current pop-up; Back returns to its previous view.
- Do not silently save on close. Closing preserves current edits while the plan stays open; Save bed settings remains the explicit saving action.
- Do not add persistence to job or shopping checkmarks as part of this layout change; retain their existing reset behavior and explain it.

## 3. Put every option in a clear place
| Action | Contents |
| --- | --- |
| Plants | Current plan plants, keep/change/remove actions, plant search, and simple/full choices. Show one selected plant’s details rather than all expanded cards. |
| Bed size | Presets, custom size, included plants, starting choices, spacing checks, and quantity estimates. Select a plant to edit its spacing instead of expanding every estimate. |
| Jobs | The five before-planting jobs, progress count, and completion message. |
| Tools | Tool choices, then one selected lesson. Keep child shopping lists and safety guidance visible; grown-up details stay closed. |
| More | Next jobs/weather, growing zone, music details, print, existing saved-plan actions, and starting again. Group these rather than showing all at once. |

Give the diagram’s plant strip numbers a matching compact key. Provide “Plant details” to read counts and first-spot measuring instructions. Keep that information available without placing the full list beneath the scene.

The seed tool uses the same bed settings and quantities as Bed size. Provide a clear way to switch to bed editing within the same pop-up, then return to the seed shopping list.

Keep **Save bed settings** distinct from the existing saved-recipe action; explain the difference in More. Saving failures and sign-in prompts must remain visible and reachable.

## 4. Carry the clean pattern through the site
- **My First Garden and Studio Intake:** retain one question per step. Use a compact title and instruction, one choice area, and Back/Next in a consistent place. Put optional explanations behind Help or More details. Show the result summary first and open extra result details on demand.
- **10 × 10:** show a compact garden summary and the selected planting option. Move sunshine, growing-zone reference, planting tables, and shopping information into named pop-ups. Preserve the specific crop selections, counts, supplies, and zone-reference behavior; do not invent an exact diagram from table data.
- **Help:** show a short Start here introduction and topic choices. Open one topic at a time rather than the full guide. Keep the full guide available for export/print.
- **Profile:** show an account summary and named choices for its existing areas, one at a time. Do not change sign-in or saved-plan behavior.
- **Music page:** apply the same quiet navigation and on-demand information treatment without changing music playback, its content, or the existing allowed floating extras.

Use the current visual identity and semantic colors. Reduce repeated headings, nested boxes, decorative badges, and instructions; do not replace clutter with tiny controls or icon-only actions.

## 5. Screen-fit and access rules
- Aim for no page-length scrolling in the main garden workspace on ordinary phone and desktop sizes.
- Never force all choices onto one screen. Long searches, lists, and lessons may scroll inside their pop-up.
- Keep buttons at least 44 pixels high, visible text labels, clear selected states, and keyboard focus indicators.
- Escape closes a pop-up; focus returns to the action that opened it. Background controls cannot be activated while it is open.
- When large text, a short landscape screen, or a device keyboard needs more room, allow safe scrolling rather than clipping controls or shrinking text.
- Preserve the full plan’s print output even though its sections are no longer simultaneously visible on screen.

## Technical implementation
1. Create a reusable scene workspace and task-dialog frame using the existing shared header and dialog primitives; scope changes so other dialogs are unaffected.
2. Replace the plan’s section-jump navigation with one active task/view state, reflected in URL search parameters. Do not introduce routes for each tool or a second router.
3. Keep crop selection, bed settings, and save state above the pop-up content so moving between tasks does not lose edits. Keep reset behavior intentional and covered by tests.
4. Refactor the diagram into a compact scene and separate details view. Keep its inch-based geometry, equal-strip rules, and existing zoom/pinch controls unchanged.
5. Reuse existing calculators, lessons, checklists, and save calls. Refactor presentation instead of copying business logic. No database, permission, or authentication changes are required.
6. Apply the compact page patterns to the other named pages and update Help to describe the new actions.

## Verification
- Test opening, switching, backing out, and closing each task; ensure only one dialog is open and focus returns correctly.
- Test that plant edits, bed settings, and quantity counts survive task switching; saving/reloading still restores the same plan and picture.
- Test failed saves, sign-out, missing plant data, unknown spacing, and unsaved setup without claiming a saved picture.
- Preserve existing checkbox reset behavior, shopping rules, crop constraints, and full print/export content.
- Walk through every tool and the named pages at 390 × 844, the current preview’s desktop size, and 1280 × 1800. Check a short landscape screen, enlarged text, and a phone keyboard.
- Check that the main workspace fits the screen, no controls overlap the diagram, and every long task remains reachable through its own scroll area.
- Run the existing garden tests and check the latest build results. Verify signed-in Profile and saved-bed behavior where an appropriate session is available; report any identity path that cannot be exercised.

## Not included
Automatic saving, new saved-checklist storage, freehand plant dragging, changed planting formulas, new crop recommendations, a new sign-in system, or a 3D garden. This is a layout and navigation redesign using the existing plan.
