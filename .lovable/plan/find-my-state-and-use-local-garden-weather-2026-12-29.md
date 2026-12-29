# Find my state and use local garden weather

## What you will see

### A grown-up-controlled location button
- **My First Garden**, **Studio Intake**, the advanced **garden plan**, and the **10 × 10** growing-zone selector will offer **Find my state** beside the existing state choices.
- Nothing will ask for location when a page opens. The browser permission request will appear only after the button is pressed, with the existing **Ask a grown-up to help** guidance kept nearby.
- While checking, the button will say **Finding your state…** and remain still. A successful match will fill the state and growing zone and show, for example, **Georgia — growing zone 8b**.
- In My First Garden, a successful match will move to **When will you plant?**, just as tapping a state does now. The other pages will keep their current Next, save, and selection behavior.
- If permission is denied, the device cannot find a location, or the place is outside the supported states, a still message will explain that the state could not be found. The ordinary state list will remain available, with no repeated prompt or pop-up.

### Weather near the family's garden
- After location is allowed, the garden plan's temperature, frost and heat warnings, and watering guidance will use that family's area rather than the current fixed Conyers, Georgia location.
- The weather area will name the state and say **Weather near your area**, so it is clear whose weather is shown. It will remain an estimate to check with a grown-up.
- Without an allowed location, the garden plan will not show Georgia temperatures as though they were local. It will show **Use my location for local weather** instead; choosing a state manually will still provide growing-zone and planting-month estimates.
- If the weather service is unavailable, a calm message will say that weather is not available right now. The garden plan and all planting tools will remain usable.
- Changing or clearing the state manually will remove the previous device-weather location, preventing weather from one place being shown beside another state's zone.

## Privacy and saving

- The exact device position will be used only inside the browser to match a state from locally stored boundaries. It will not be sent to a reverse-geocoding service.
- Before saving or requesting weather, the position will be reduced to two decimal places, roughly a mile-wide area rather than an exact spot. Only those rounded coordinates will go to Open-Meteo.
- Only the rounded coordinates will be included when a family chooses **Save bed settings**, so local weather can return after reload. Guest plans keep them on the current device; signed-in plans keep them in the family's existing private garden-plan record. Exact coordinates will never be saved.
- Older saved gardens without a weather location will open unchanged and offer the location button. No new database table, account requirement, or automatic location tracking is needed.

## Technical details

- Add a lazy-loaded `src/lib/stateFromCoordinates.ts` helper using locally bundled US Census state boundaries from `us-atlas`, with `topojson-client` and `d3-geo` for point-in-polygon matching. Return only names supported by `STATE_HARDINESS_ZONES`; include the data license and load the boundaries only when the button is used.
- Add a shared `FindMyStateButton` that calls `navigator.geolocation.getCurrentPosition` only on press, uses low-accuracy location with a bounded timeout, rounds coordinates immediately, reports pending/error/success without animation, and passes `{ state, zone, subZone, weatherLocation }` to the page.
- Wire the shared control through `FirstGarden.tsx`, `StudioIntake.tsx`, `CropOracle.tsx`, and `TenByTen.tsx`. Carry the rounded `weatherLocation` through the existing intake navigation state, and clear it whenever a different manual state choice would make it stale.
- Change `useWeatherAlert` to accept a nullable rounded location. Make no request when it is null, use `timezone=auto` instead of a fixed eastern-time zone, cancel stale requests when the location changes, and keep the existing 30-minute refresh only while a location is present.
- Add an optional, range-validated `weatherLocation` to `savedBedPlan.ts` and the existing `garden-bed-settings` plan schema; restore and reset it with the other plan settings and redeploy that function. No database migration is needed.
- Update the User Guide with the button's purpose, grown-up permission, manual alternative, and the rounded-location weather explanation.
- Add tests for state matching (including border cities, Alaska, Hawaii, and outside-US locations), coordinate rounding, no geolocation request on page load, permission success and denial, no weather request without a location, rounded weather request URLs, stale-location clearing, and old/new saved plans.
- Check the full flow in the running app with mocked device locations at phone and desktop sizes: allow and deny permission, finish My First Garden, confirm the weather request uses rounded coordinates, save and reload, and verify there is no sideways overflow or unexpected motion.
