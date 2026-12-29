# Project rules

- Main pages start with `PageHeader` (`src/components/layout/PageHeader.tsx`) and keep reading content in `.page-shell` and screen-fit garden scenes in `.scene-shell`; do not add per-page fixed top bars. Why: one top row and one reading width keep every page readable for young children.
- The Home / Help / My garden buttons come from `NavButtons` in `src/components/GlobalNav.tsx`; the floating copy is only for pages not listed in `PAGES_WITH_TOP_ROW`. Why: the buttons must never be drawn twice or cover a page's own controls.
- Which pages show the floating extras (music player, growth seed, discovery hints, logos) is decided only in `src/lib/floatingExtras.ts`; `SeedGrowthIndicator` stays mounted everywhere so discoveries keep counting. Why: planning pages must stay free of floating items without losing progress tracking.
- Shared text sizes and spacing use the `page-*` and `section-title` classes in `src/index.css`. Why: one text scale across pages.
- Account bed-plan snapshots are private Lovable Cloud rows accessed only by the `garden-bed-settings` function, which verifies the existing Clerk or Cloud session and derives ownership itself. Guest snapshots stay in versioned IndexedDB through `deviceGarden`; shared saving hooks choose a distinct device or verified-account owner. Why: the app has both identity systems and must never trust a client-supplied owner.
- Saved bed diagrams derive inch-based SVG geometry from the same equal-strip estimate as the calculator and use react-zoom-pan-pinch for spatial controls. Why: planting counts remain consistent and touch/trackpad gestures stay reliable.

- Scene tasks use the shared TaskDialog with one URL-selected task, bounded internal scrolling, and state owned above the task. Why: one task stays readable without losing edits or creating nested dialogs.
- Bed size is saved in feet regardless of the entry unit; convert inches only at the calculator boundary. Why: switching units must not change saved beds or planting quantities.

- Account planted-spot journals and photos use the verified garden-bed-settings owner; device journals use the separate IndexedDB repository; saved geometry identities come from its pure plantedSpots module shared with the UI. Why: ticks must not migrate to moved spots, and both sign-in methods need identical private access.

- A saved garden holds several garden places: the plan's own bed is the first place and further beds or pots live in `extraPlaces`; sorting rules live only in `gardenPlaces.ts`, and spot keys for places other than `main` carry a place-id prefix. Why: older single-bed saves and their planted journals keep working unchanged.

- The garden journey (steps, per-step helpers and the next-action order) lives only in `src/lib/gardenJourney.ts`; pages render it with `GardenJourneyBar` and `ContinueGardenButton` and open existing pop-ups rather than adding new ones. Why: every page must name the same step and the same next action.

- The default presentation is fresh and light: semantic HSL tokens, warm cream surfaces, forest-green actions, and readable sans-serif body text; keep technical monospace for measurements and code. Why: one consistent visual system keeps the whole site readable for ages 7–9.

- Cultural method summaries and sources live in `src/data/farmingMethods.ts`, shared across Help, settings, and tools; distinguish modern methods, living traditions and evidence, and never present app-written reflections as quotations. Why: children need accurate cultural credit and safe practical learning.

- Calm defaults apply to everyone with no switch: no autonomous motion (global CSS rule plus `MotionGlobalConfig.skipAnimations`), no sound or speech without a button press, no floating player, seed or hints, and messages through `CalmStatus` (`toast` from `@/hooks/use-toast` or `@/lib/calmToast`), never sonner or timed toasts. Why: unexpected movement, sound and vanishing messages distress autistic children.
- Every pop-up is a `TaskDialog` in one fixed order — story, `FirstThen`, the job, What happens next, Close — with `ReadAloudButton` in `PageHeader` and `TaskDialog` only; First/Then texts and each step's real-garden job live in `gardenJourney.ts`, tool stories reference `farmingMethods.ts` ids, and pictures come only from `gardenPictures.tsx` (one picture, one meaning). Why: the same routine and symbols on every screen keep the app predictable.
- Every garden tool renders through `GardenToolLesson` in four fixed parts — What this is, What to do, Go and do it, For grown-ups — and its buttons and labeled parts come from `src/components/layout/toolParts.tsx` (`PictureButton`, `OpenCloseButton`, `ToolPart`, `PictureLine`); tools never import icons directly or animate open/close. Why: children meet the same layout, pictures and still screens in every tool.

- Device location is requested only by `FindMyStateButton` on a press; the state is matched on the device in `src/lib/stateFromCoordinates.ts`, and only coordinates accepted by `readWeatherLocation` (two decimal places) may be saved or sent to the weather service. Why: a child's exact position must never leave the device.
