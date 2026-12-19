# All garden tools open, with saving on this device

## Goal

Families can use every gardening setting without signing in. Their garden stays on the current device. Signing in is an optional way to open the same garden on other devices.

Keep the fresh cream-and-green look, large child-friendly buttons, full-screen garden picture, and one compact pop-up at a time.

## Confirmed starting points

- Profile and testing documentation are currently wrapped in a sign-in requirement. Profile also redirects visitors without a Clerk account to sign-in.
- Bed saving and the planted journal currently require an account. The garden journey treats sign-in as a required step.
- Saved soil settings disappear for visitors without an account. Lesson completion and field-journal submissions also require sign-in.
- Weekly jobs and Continue my garden read the account-backed saved plan and planted journal.
- Profile contains owner-only crop-data maintenance actions. These must not become public when family settings open.

These findings come from the current code, not a complete live-data or security audit.

## 1. Make device saving a real option

Add one shared device-saving system for:

- Garden choices, growing zone, beds and pots, included plants, starting choices, spacing, and marked planting spots.
- Planted ticks, planting dates, notes, and photos belonging to each saved spot.
- Before-planting jobs, shopping-list ticks, saved soil settings, saved plant recipes, and lesson progress and journal attachments.

Keep **Save bed settings** as the explicit action for committing the garden plan and marks. Keep **Save spot** for planted notes and photos. Save individual checklist changes as they are ticked, so the journey remains consistent after reload.

Show **Saved on this device** only after saving succeeds. Explain once, in the settings area: “This garden stays in this browser. Clearing browser data removes it. People using this browser can see it.”

Handle unavailable storage, full storage, damaged saved data, and failed photo saves with a clear message and retry. Never silently discard a garden or claim a failed save worked. Device saving does not promise that the whole site works without internet.

## 2. Remove family-facing sign-in barriers

- Open Profile and testing documentation without an account. Profile becomes a useful **My garden & settings** page for everyone, with the saved garden, device-saving information, and optional account access.
- Make Home, Help, and My garden available in the shared navigation. Put optional sign-in in My garden so it does not block a gardening step.
- Let visitors save bed settings, mark spots, keep planted journals, save soil settings and recipes, complete lessons, and keep journal attachments on this device.
- Use the same saved garden in the picture, seed calculator, Before planting, weekly jobs, and Continue my garden.
- Replace required sign-in messages with the correct device-saving status. Keep all ordinary tools accessible regardless of account state.
- Keep owner-only maintenance controls and private account records protected. Guest access is not permission to change the shared crop catalogue or read another family's garden.

## 3. Keep sign-in optional and prevent accidental replacement

Use **Open my garden on other devices** to explain the optional account benefit.

After sign-in, offer to copy the device garden and its associated notes, photos, and progress to the family's private Lovable Cloud account. Do not upload device photos or attachments before that choice.

If both the account and device have a garden, let the family choose **Use this device’s garden** or **Open my account garden**. Do not silently merge or overwrite either. Keep the device copy until the full transfer succeeds; partial photo failures must remain retryable.

Signed-in saves use private account storage. Signing out returns to the separate device garden without copying account data into it or displaying cached private records. Switching accounts must not mix gardens or photos.

## 4. Check accuracy and fix what the checks reveal

Create a feature checklist covering every page, visible action, setting, and saving path. Exercise it rather than assuming that removing a sign-in message makes a feature work.

Priority checks:

- First Garden selections reach the studio and sort into beds or pots without losing picks. Listed keep-apart plants remain separated.
- Feet and inches describe the same saved bed. Equal-strip estimates, seed counts, measured rows and columns, marked layouts, and shopping quantities agree. Count one seed per planting spot, with no automatic extras.
- Moving or resizing a place does not attach an old planted tick, note, or photo to a different physical spot.
- The next gardening action depends on saved work, not whether someone signed in. Checklist completion survives reload and is used consistently on every page.
- Weekly jobs use the chosen zone, actual saved plants, and planted dates. Unknown dates or spacing produce a request to check, not an invented exact answer. Frost and harvest guidance stays clearly labelled as an estimate.
- Every advanced tool opens, accepts its settings, closes without losing edits, and gives the expected result. Missing source information is acknowledged rather than replaced with unsupported gardening claims.
- Music starts from a deliberate tap, navigation and event links open correctly, discovery progress counts correctly, and printing remains readable.
- Lessons record personal completion locally; local journal entries must not pretend to be submitted for review or certified.

Fix failures found by these checks in the affected paths. Report any external-service or account-dependent check that could not be completed instead of claiming every feature is verified.

## 5. Verification and guidance

- Add small tests for device saves and reloads, photo validation, stable spot ownership, storage failures, checklist persistence, account/device separation, transfer conflicts, and journey decisions without sign-in.
- Run the existing tests and all new tests; resolve current build errors.
- Walk through real guest saving in the browser with no account and no simulated save responses: create several places, change size and spacing, save, mark spots, add a planted tick with a photo and notes, reload, and open weekly jobs.
- Exercise saved soil settings, recipes, lesson completion, attachments, and checklist reloads.
- Check desktop at 1280 × 1800, the current 777 × 818 view, and a 390-pixel phone view: no sideways overflow, covered controls, or nested pop-ups.
- Test optional account transfer and a second browser session when an authorized account is available. Keep private-account access checks; do not create fake account success.
- Update Help and Dev Guide with guest saving, its device/browser limits, optional account transfer, and clear saving messages.

## Technical details

- Retain the current app stack and shared PageHeader, NavButtons, TaskDialog, gardenJourney, gardenPlaces, and floatingExtras conventions.
- Use a versioned IndexedDB repository for device records and photo/attachment blobs. Reuse existing validated plan formats, inch-based geometry, and stable planted-spot keys. Do not store blob URLs as permanent photo references; recreate and release them as needed.
- Give the saving hooks one storage interface with explicit device and authenticated-account implementations. Guest writes remain on the device and never invoke account-only endpoints or anonymous sign-up.
- Scope query caches and loaded state to the storage mode and verified account; clear private caches on account changes. Persist checklist state against the relevant garden/place and invalidate affected quantities when settings change.
- Route saved soil settings, recipes, and lesson journals through the same mode decision instead of independent sign-in checks. Consolidate duplicated lesson-journal paths.
- Extend verified account handlers only where optional transfer and cross-device records require it, preserving server-derived ownership. Inspect live schemas, policies, and grants before proposing any necessary migration; do not weaken existing privacy rules or add unrelated columns.
- Keep owner-only maintenance authenticated. Move Profile's hook calls out of event handlers while separating personal settings from maintenance actions.

## Completion criteria

A visitor can complete Plan → Get ready → Plant → Care, save and reload their garden, notes, photos, and progress, and use every family-facing setting without signing in. Account access adds cross-device saving, not access to otherwise locked garden tools. No other family's private data or owner-only controls become public, and the final report distinguishes verified functions from unverified dependencies.