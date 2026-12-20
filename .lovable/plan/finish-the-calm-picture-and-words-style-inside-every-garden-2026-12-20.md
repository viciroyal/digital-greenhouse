# Finish the calm, picture-and-words style inside every garden tool

## What you will see

Every garden tool will read and look like the farming cards: short sentences, the same labeled parts in the same order, and a still picture beside every button.

### The same four parts in every tool
Each tool on the garden plan will show its content in this fixed order, each part with its own picture and heading:

```text
What this is        one or two short sentences
What to do          numbered steps, one action each
Go and do it        the real garden job, away from the screen
For grown-ups       closed by default: measurements, recipes, shop links
```

The story, First / Then boxes, and "What happens next" stay exactly where they are now in the pop-up.

### Tools covered
- Get the soil ready (including the soil recipe and JADAM parts inside it)
- When to plant
- Start my seeds (including the seed readiness and two-week parts inside it)
- Choose plant neighbors
- Plants that help with bugs
- Plant a tree with a grown-up
- Get supplies with a grown-up
- Music & garden learning
- The pop-ups around them: bed settings, bed diagram and spot marking, garden places, planted plants list, before-planting jobs, shopping lists

### Wording, line by line
- One idea per sentence, about 12 words or fewer, literal words only.
- Replace or explain grown-up words where they appear, for example "BACKFILL (70/30)", "HOLE WIDTH (ft)", "Full IPM catalog", "OMRI-listed", "No-till", "amendments".
- A hard word that must stay is followed once by a plain meaning, the same way on every screen.
- All-capitals labels become normal sentence case.
- Exact amounts, spacing, hole sizes, recipes and shop names are not changed. They move under "For grown-ups" with a plain one-line explanation above them.
- Safety lines keep their meaning and start with "Ask a grown-up".

### Smaller buttons
- Every button inside a tool gets one picture beside its words, taken from the shared picture set, so one picture always means one thing.
- Buttons with only a picture gain a short word; buttons with only a word gain a picture.
- Open/close headers, tabs, add, remove, save, zoom, mark, tick, photo, note, search and shop-link buttons all follow this.
- Buttons stay at least 44 px tall and keep their current action. No button is added or removed.
- The selected tab or choice shows a tick and the word "Chosen", not colour alone.

### What does not change
- What each tool calculates, saves or loads.
- The steps, pop-up order, Read it to me, and the calm rules.
- The farming cards themselves.
- Seven older tool files that no screen uses any more are left untouched.

## Technical details

- Add missing meanings to `GARDEN_PICTURES` in `src/components/layout/gardenPictures.tsx` (for example add, remove, search, photo, note, zoom in, zoom out, whole bed, shop link, open, chosen). No icon is imported directly inside a tool.
- Add one small shared `ToolPart` (picture + heading + body, modelled on `MethodPart` in `FarmingMethods.tsx`) and one `PictureButton` wrapper so every tool button gets picture + word and the 44 px minimum from one place.
- Extend `gardenPlainWords.ts` with the single plain-meaning glossary so repeated terms read the same in every tool.
- Rewrite visible text and button markup in: `SoilLinkPanel`, `JadamPanel`, `JadamCalendar`, `BrewCard`, `PlantingCalendar`, `PropagationPanel`, `PropagationReadiness`, `TwoWeekDashboard`, `CustomPairingPanel`, `ScentCorridorPanel`, `FoodForestHoleProtocol`, `ProSuppliersPanel`, `ModalReference`, `GardenLearning`, `BedSizeCalculator`, `GardenBedDiagram`, `GardenPlacesPanel`, `PlantedPlantsList`, `BeforePlantingChecklist`, `GardenShoppingList`, `GardenToolLesson`.
- Supplier notes and specialty labels in `ProSuppliersPanel` get plain rewrites; names and links stay.
- Remove leftover `motion` / `AnimatePresence` open-close wrappers in these panels in favour of plain `details` or still show/hide, matching the calm rule.
- Remaining inline `text-sm` reading text in these tools moves to the shared `page-*` sizes.
- Tests: extend `calmGuide.test.tsx` so every mounted tool renders its four parts in order, every button inside a tool has both a picture and a text name, and no tool text contains the listed grown-up words outside "For grown-ups". Existing calculation tests stay unchanged and must still pass.
- Check in the browser on phone, 957 px and desktop: open each of the eight tools, confirm parts, pictures, no sideways overflow, and that each button still performs its action.
- Update `roadmap.md` (close the open item) and the Help page line that describes tool layout.
