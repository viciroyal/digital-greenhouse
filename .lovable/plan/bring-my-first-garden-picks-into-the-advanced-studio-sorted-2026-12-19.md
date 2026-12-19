# Bring My First Garden picks into the advanced studio, sorted into beds and pots

## What happens today

- My First Garden picks 3 to 6 plants, but its "more tools" button opens the advanced studio empty. The picks are not carried over.
- The advanced studio saves one bed per account, with one group of plants in it.
- The plant list already knows, for every plant, its listed neighbors, its season and its spacing. About three in four plants also have a smallest pot size. A short built-in list names plants that should be kept apart.

## What you will see

1. **One button in My First Garden:** "Plan where these go". It opens the advanced studio with the same plants, growing zone and space already filled in. No questions are asked twice.
2. **Plants are sorted for you** into "garden places": one bed, several beds, one pot or several pots, depending on what was picked.
3. **Each place gets a simple name and reason**, for example:
   - "Bed 1: Tomato, Basil, Marigold. These are listed as good neighbors."
   - "Pot 2: Mint. Mint gets its own pot so it stays apart from Parsley."
4. **A row of place buttons** sits above the garden picture (Bed 1, Bed 2, Pot 1 ...). Tap one to see that place's picture. Bed size, Mark plant spots, My garden layout, Planted plants, Jobs and Tools all work on the place you are looking at.
5. **You stay in charge.** A "Sort my plants" pop-up lets you move a plant to another place, add a place, or tap "Sort again for me". If you put two plants together that should be apart, a plain warning appears, and the choice is still yours.
6. **Nothing is replaced by surprise.** If you already have a saved garden, the studio asks: "Use my First Garden picks" or "Keep my saved garden". Your saved garden only changes when you tap Save bed settings.

## How plants are sorted

- **Window or Porch:** pots. Plants share a pot only when they are listed neighbors and both fit. Otherwise each plant gets its own pot. Pot size comes from the plant list; when a plant has no pot size listed, it says "Ask a grown-up to choose the pot size" instead of guessing.
- **Garden Box:** one 4 × 4 foot bed to start. Plants move to a second bed only when they should be kept apart, or when a plant's strip would be too narrow for its spacing.
- **Big Yard:** 4 × 8 foot beds, using the same rules.
- **Grouping order:** first keep apart plants on the keep-apart list. Then put listed neighbors together. Then prefer plants that share a planting season. Tall and low plants are mixed where possible.
- **Honest wording:** when two plants are together only because nothing says to keep them apart, the reason reads "No problems are listed for these plants", not "these help each other".
- **Sunshine:** the plant list does not hold sun needs for each plant, so sorting does not use sun. Your sunshine choice is shown as a reminder on each place.
- Inside each bed, the existing rule stays: equal strips, one plant type per strip, one seed per spot.

## What stays the same

- My First Garden's four questions and its plant picks.
- The advanced studio's own start (Skip to Advanced Studio) and its plant suggestions.
- Feet and inches, measured rows and columns, marked spots, planted ticks, photos and notes.
- Your current saved bed becomes "Bed 1" with its marks, ticks, photos and notes kept.

## Build steps

1. Add the sorting rules as one small, tested piece.
2. Pass the picks, space, sunshine and growing zone from My First Garden to the studio.
3. Let the studio start from an exact plant list.
4. Let a saved garden hold several places, each with its own size, plants and marks.
5. Add the place buttons and the "Sort my plants" pop-up to the garden scene.
6. Update Help with a short "From My First Garden to my garden places" topic.
7. Test the rules, then walk through on phone and desktop with simulated saving so your real garden is untouched.

## Technical details

- New pure module `src/components/crop-oracle/gardenPlaces.ts`: `sortIntoPlaces(picks, space)` returns `{ kind: 'bed' | 'pot', plantIds, size, reason }[]`. It reuses `isAntagonist`, `isExplicitCompanion` and `companionScore` from `src/lib/companionScoring.ts`, `parseSpacing` from `bedEstimate.ts`, and `min_container_gal`. Greedy placement: highest total companion score first, never co-placing antagonists, capacity = strip width at least the plant's spacing.
- `FirstGarden.tsx`: navigate to `/crop-oracle` with `location.state` `{ fromFirstGarden: true, cropIds, space, sun, hardinessZone, hardinessSubZone, selectedState }`. Space maps to environment: window/porch to `pot`, garden box/big yard to `raised-bed`.
- `CropOracle.tsx`: read that state next to the existing `fromIntake` branch, set the picks as fixed plants per place (through the existing manual-override path), go to the scene, and block auto-restore of the saved plan until the owner chooses. Selected place lives in a `?place=` search param beside `?task=`.
- `savedBedPlan.ts`: plan version 2 adds `places` (max 8), each `{ id, kind, name, bed, plantIds (max 13), marks }`; shared fields (environment, zone, state) stay at the top. A version 1 plan is read as a single place. The same schema change goes into the `garden-bed-settings` function, keeping the 25 kB limit and total 1,500 marks.
- Planted-spot keys in `plantedSpots.ts` gain a place id for new places; the first place keeps today's key format so existing rows and photo paths still match. No table change is expected.
- Tests: `gardenPlaces.test.ts` (keep-apart plants never share, listed neighbors share, strip too narrow opens a new bed, pots without a listed size say so, same input gives same result), plus saved-plan tests for version 1 to version 2 reading and per-place marks.

## Optional ideas

- A combined shopping list across all places.
- A printable page with every place's picture.
