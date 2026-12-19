# A fresh, simple, faster whole-site experience

## What changes

Refresh the whole site together with warm cream backgrounds, soft green surfaces, dark readable text, and clear green action buttons. Make garden jobs easier to reach, reduce what competes for attention, and measure loading improvements—without changing planting rules or replacing saved gardens.

The experience remains for ages 7–9: short sentences, visible button labels, large touch targets, a garden picture, and one task open at a time.

## What the code confirms

- The garden already has Plan → Get ready → Plant → Care, a next-action area, place buttons, a save area, and shared task pop-ups. Improve these rather than introduce a second navigation system.
- The shared theme is dark, and several pages and navigation buttons also specify their own dark colors. Changing the shared colors alone would leave mismatched screens.
- Secondary pages already load separately. Their loading placeholders are blank backgrounds.
- The crop list already stays cached during a session, but its initial load requests full crop rows in sequential batches. Measure its contribution before changing data fetching.

These are code findings, not measured causes of slow loading.

## 1. Establish one fresh visual system

- Warm cream canvas, near-white cards, soft sage selected areas, forest-green text and primary actions, restrained borders and shadows.
- Use a friendly, highly readable sans-serif for everyday text; retain a restrained playful heading style and reserve monospace for measurements or technical examples.
- Consistent buttons, inputs, selected choices, checklists, status messages, menus, and pop-ups across every page. Selection must use a tick or label as well as color.
- Replace glowing frames, heavy gradients, dark overlays, and decorative blur where they compete with reading. Keep logos, plant information, music, event artwork, and the site's cultural identity.
- Keep the new look as the default; do not add a theme toggle.

## 2. Simplify the garden screen

```text
Back / Page name / Home / Help / Sign In
Plan → Get ready → Plant → Care
Bed or pot selector
Garden picture
One next action + up to two related shortcuts
Saved / Changes to save + Save bed settings
```

- Keep the four steps tappable and the current step unmistakable.
- Combine duplicate destinations: show a task once in the main action area, not in several rows.
- Open each prominent shortcut directly to its task, without first visiting a tool menu.
- Show at most two secondary shortcuts for the selected step. Put the remaining helpers and less-used settings in a clearly labeled More tools entry, grouped by garden step.
- Keep place switching easy. Move the sorting explanation and Sort my plants into the place-management task instead of a permanent paragraph and extra action competing with the picture.
- Keep Save bed settings visible, with a short saved/unsaved message. Never save automatically or hide the only saving action.
- Keep one bounded pop-up, a stable Close button, preserved edits, and a direct Next action when appropriate. No nested pop-ups.
- On phones, keep the picture and main action useful without forcing every option into a tiny screen. Allow scrolling inside long tasks; do not shrink text to avoid it.

## 3. Apply the same look to every page in one release

- **My First Garden and Garden Planner:** one question at a time, compact choice cards, clear selected counts, consistent Back/Next placement, and secondary options tucked away. Preserve multiple selections and the transfer of picks into beds and pots.
- **10 × 10:** clear sunshine choices and compact sections for plants and supplies. Preserve its specific crop selection, quantities, prices, zone guidance, and current handoff behavior.
- **This week's jobs:** short job cards and a clear return to the garden. Keep additional grown-up information out of the main reading path.
- **Help:** keep the four-step grouping; use concise topic buttons and easy-to-read task content.
- **Profile and sign-in:** matching light surfaces, readable fields and notices, and a prominent Continue my garden action where it already belongs. Preserve authentication providers and permissions.
- **Music:** calm reading surfaces and clearly separated playback controls; reduce background visual competition without removing music or changing playback behavior.
- **Crop Library, Dev Guide, testing documentation, and not-found page:** matching typography, surfaces, navigation, and readable tables/code. Preserve long-form reference content and printing.
- Restyle shared floating controls to match without multiplying them or bringing them back over planning tasks. Discovery tracking must continue even when its visible extras are hidden.

## 4. Improve and verify speed

First record repeatable cold-load and warm-navigation measurements for Home, Garden Planner, the garden screen, Crop Library, and Music under the same phone-like conditions.

Then:
- Keep the existing page-level lazy loading and crop-query cache.
- Load optional heavy tool panels when opened where dependency inspection confirms this reduces initial loading; avoid splitting tiny controls into excessive requests.
- Replace blank loading placeholders with lightweight, accessible loading states that show the page structure and a short loading message.
- Remove unnecessary continuous decoration, oversized blur layers, and expensive effects on ordinary screens; respect reduced-motion preferences.
- Inspect large-list rendering and repeat calculations. Optimize or virtualize only where profiling shows a benefit.
- Inspect crop payload and request timing before adjusting fetch strategy. Do not drop fields, omit crops, or change the sorting/selection result to make the page appear faster.
- Compare before/after timings and initial transferred code. Report measured gains and any remaining network or sign-in delay honestly; a prettier loading state is not a speed improvement.

## Technical implementation

- Keep React/Vite, the existing router, Lovable Cloud, identity systems, and existing data contracts. No framework migration, new tables, or changes to planting calculations.
- Define HSL semantic tokens and shared typography in `src/index.css` and `tailwind.config.ts`; convert page-specific hard-coded presentation colors rather than layering broad override rules over them.
- Reuse `PageHeader`, `NavButtons`, `GardenJourneyBar`, `GardenJourneyNext`, and `TaskDialog`. Keep journey decisions in `gardenJourney.ts` and floating visibility in `floatingExtras.ts`.
- Keep steps/tasks URL-addressable and retain per-place state, feet/inches conversion, marked spots, private photos and notes, and existing save behavior.
- Update project guidance for the new default visual direction. Track implementation tasks in `roadmap.md` once implementation is approved.

## Acceptance checks

- Review every route together at desktop 1280 × 1800, the current 777 × 818 size, and a 390px phone width; no leftover dark reading panels, unreadable controls, overlapping navigation, or sideways page scrolling.
- Verify keyboard focus, dialog Escape/Close behavior, touch targets of at least 44px, normal-text contrast of at least 4.5:1, and readable selected/error/saved states.
- Exercise First Garden → studio → places → bed size → save → mark → planted list → care; verify tool shortcuts, browser back, reload restoration, and print output remain intact.
- Record tap counts for common jobs before and after. Every primary garden task should open directly from its visible action; reduction must not hide essential choices or safety guidance.
- Run existing tests and add focused tests for any changed navigation/visibility rules. Resolve fresh build errors.
- Check authenticated pages with an available real session; clearly identify any provider-specific path that cannot be exercised. Use simulated saves for repeatable visual checks and distinguish them from actual account-saving verification.
- Deliver the whole-site visual update together, not a mixture of refreshed and old pages.
