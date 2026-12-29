# Fix the blank garden after the last question

## What happened

I answered all five questions on a screen the size of your phone.

- **The blank screen is real.** The result page opens before the plant list has finished loading. Until then it says "Your Garden! · 0 plants" with empty space below it and no message.
- **It lasts longer on a slow connection.** It was under 1 second on a quick connection and about 5 seconds on a slow one.
- **If the plant list cannot load, the page gives the wrong reason.** It stays blank while it retries, then says "No plants fit all those choices for this month." The real problem is the connection.
- **When the plants load, the garden works.** A March test garden showed five plants, and "Plan where these go" sorted them into two beds.

This matches what you described, but your preview kept no error record, so I cannot confirm it was the exact cause on your phone.

The full garden plan is separate from this first result. It is kept only after you tap **Plan where these go** and then **Save bed settings**.

## What will change

### 1. The result is never blank

After the month is tapped, the page always shows one of these:

| What is happening | What the family sees |
|---|---|
| Plants are loading | A still picture and "Finding your plants. Please wait." No "0 plants" and no "Your Garden!" yet |
| Plants could not load | "We could not load the plants. Check your internet." with a **Try again** button. All five answers are kept |
| Plants loaded, but none fit | The current "No plants fit" message with **Change month** and **Change what to grow** |
| Plants loaded | "Your Garden!" with the plant names |

### 2. The garden and next step are easy to see on a phone

- Shorten the top of the result page, where the picture is cut off and pushes the plants down.
- Make the plant buttons more compact, still at least 44 px tall.
- Keep **Plan where these go** visible at the bottom of the phone screen while the plant names scroll.
- Add one short line: "Your garden is not saved yet. Tap Plan where these go, then save it."

### 3. The next page is not cut off

On a phone, the "Your garden starts here" box on My Garden Plan is cut off at the top and bottom. It will show its full message.

## What stays the same

- The five questions, the planting-month rule and how plants are chosen.
- Nothing replaces a saved garden until **Save bed settings** is tapped.
- No moving pictures or sounds are added.

## How it will be checked

- Tests for loading, failed loading with Try again, no matching plants, and plants found.
- The full path on phone screens (320, 390 × 606 and 390 × 844) and desktop: five questions, result, garden plan, save, reload.
- The same path with a slow connection, and with a failed connection that then recovers.

## Technical details

- `src/pages/FirstGarden.tsx`: read `isError`, `isFetching` and `refetch` from `useMasterCrops`. Choose the result state from whether `allCrops` exists, not from `isLoading` alone, because a query paused while offline has no data and is not "loading". Render the heading, plant count and "More and print" only when data exists.
- Use the existing `Picture` component and `scene-button` styles. Give the loading message `role="status"` and the failure message `role="alert"`.
- `src/index.css`: phone rules for the compact result heading, plant buttons and fixed action row. Fix the clipped empty-garden box in `src/pages/CropOracle.tsx` or its phone styles.
- `src/test/wizardChoices.test.tsx`: make the mocked plant query adjustable and add the four result states.
- No database or saved-data changes.

## Optional ideas

Not included unless you ask:

- Remember the five answers if the family leaves the page before saving.
- Load the plant list faster by requesting its three parts together instead of one after another.
