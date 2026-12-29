# Current work
- [x] Shared device saving for beds, planted journals/photos, checklists, recipes, soil settings, lessons and attachments.
- [x] Public family settings and testing guide; private account records and owner maintenance remain protected.
- [x] Explicit device-to-account transfer choice; device copy retained on success or failure; transfer regression tests passed.
- [x] Garden journey, seed quantities, care guidance, and deliberate music playback checked; unsafe music-based soil doses removed.
- [x] Public routes and primary tool actions checked at 390, 777, and 1280 pixels; guest reload and attachment checks passed; 271 regression tests passed.
- [x] Removed simulated/inert controls and obsolete sign-in barriers; saving controls wait for successfully loaded records.
- [x] Shared sourced introductions for 17 farming methods; corrected deeper cultural lessons, journal prompts, and evidence labels.
- [x] Live guest learning-helper answer checked, including JADAM’s Korean origin and a safe learning activity.
- [ ] Real account transfer and second-device reload: needs an authorized disposable account to avoid replacing the owner’s existing private garden. Authorized owner settings were read successfully without changing private rows; the usual Clerk sign-in and owner-only maintenance actions remain unchecked.

# Calm, predictable garden guide for autistic children
- [x] Calm screens: nothing moves or sounds by itself; messages show in one still place.
- [x] Pictures with words on the steps, pop-up buttons and tool lists.
- [x] Read it to me on every page and pop-up.
- [x] First / Then card, story first, Go and do it, What happens next.
- [x] Tests, Help page, saved rules, and checks on phone, tablet and desktop.
- [x] Pictures on the smaller buttons inside individual tools, and a line-by-line wording pass of the tool texts; every tool shows What this is, What to do, Go and do it, For grown-ups.
- [ ] Plain-word pass of the JADAM mixture descriptions stored in `src/data/jadamProtocols.ts` (grown-up recipe data shown inside For grown-ups).
- [x] Rewrite all 17 farming method cards for children with short sentences, consistent sections, and picture-with-word labels.

# Whole-app gap review
- [x] Identify the biggest missing pieces from the current code and verified checks; reported family privacy/terms, account deletion, family feedback, remaining tool wording/pictures, and the second-device transfer check without adding unrequested features.

# Plants that fit the planting month
- [x] My First Garden asks the planting month and shows only plants whose estimated planting window includes it; the month travels into the garden plan and is saved with bed settings.

# Compact, readable phone experience
- [x] Fit the main phone screens neatly with minimal scrolling, readable text, 44px touch controls, and no logos covering actions; checked at 320px, 390×606, and 390×844.
- [x] Check navigation and page purpose on Home, planners, garden, music, profile, and Help; full garden flow, pop-ups, Help/My garden links, and question-top resets passed.

# Garden result never blank
- [x] Clear loading, could-not-load and no-match messages after the last question; next step always in view on phones; full message in the empty garden box; saved garden picture and buttons no longer overlap on phones.

# Find my state and local weather
- [x] Find my state button (pressed by a grown-up, never automatic) on My First Garden, Studio Intake, the garden plan and 10 × 10; state matched on the device.
- [x] Garden plan weather uses the family's rounded area instead of a fixed Georgia town; no temperatures without an allowed location; rounded area saved with bed settings.
- [x] Tests, Help page, and phone and desktop walkthrough (allow, refuse, save and reload, clear state, weather service failure).
