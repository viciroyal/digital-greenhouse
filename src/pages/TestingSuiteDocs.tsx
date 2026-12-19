import PageHeader from '@/components/layout/PageHeader';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="border rounded-2xl mb-3 overflow-hidden print:border-muted" style={{ borderColor: 'hsl(var(--border))' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left font-['Staatliches'] text-base tracking-wider print:py-2"
        style={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }}
      >
        <span>{title}</span>
        {open ? <ChevronUp className="w-5 h-5 shrink-0 print:hidden" /> : <ChevronDown className="w-5 h-5 shrink-0 print:hidden" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 py-4 font-['Space_Mono'] text-xs leading-relaxed space-y-3 print:py-2" style={{ color: 'hsl(var(--foreground))' }}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="hidden print:block px-5 py-3 font-['Space_Mono'] text-xs leading-relaxed space-y-2" style={{ color: 'hsl(var(--foreground))' }}>
        {children}
      </div>
    </div>
  );
};

const Code = ({ children }: { children: string }) => (
  <pre className="rounded-lg px-4 py-3 text-[11px] leading-snug overflow-x-auto whitespace-pre-wrap" style={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', border: '1px solid hsl(var(--border))' }}>
    {children}
  </pre>
);

const TestingSuiteDocs = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" style={{ background: 'hsl(var(--background))' }}>
      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print\\:block { display: block !important; }
          .print\\:border-muted { border-color: #ccc !important; }
          .print\\:py-2 { padding-top: 0.5rem !important; padding-bottom: 0.5rem !important; }
          * { color: #222 !important; background: white !important; }
          pre { background: #f5f5f5 !important; border: 1px solid #ddd !important; }
        }
      `}</style>

      <PageHeader title="Testing guide" onBack={() => navigate(-1)} />
      <div className="page-shell flex justify-end py-4 no-print"><button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-4 py-2 rounded-full font-['Space_Mono'] text-xs"
          style={{ background: 'hsl(var(--secondary))', color: 'hsl(var(--foreground))' }}
        >
          <Download className="w-4 h-4" /> EXPORT PDF
        </button></div>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="font-['Staatliches'] text-3xl md:text-4xl text-center tracking-widest mb-2" style={{ color: 'hsl(var(--foreground))' }}>
          TESTING SUITE DOCUMENTATION
        </h1>
        <p className="text-center font-['Space_Mono'] text-xs mb-8" style={{ color: 'hsl(var(--muted-foreground))' }}>
          Technical reference • Vitest • 100+ automated tests • v4.0
        </p>

        <Section title="Family garden checks">
          <p>Garden settings and learning are open without signing in. Device checks cover saved bed size, marked spots, planted ticks, notes, photos, shopping lists, and lesson files returning after reload.</p>
          <p>Public pages and main garden-tool actions were checked on phone, tablet, and desktop sizes. There are 271 passing regression tests, including failed saves, separate account/device data, and planting quantities.</p>
          <p>Farming-method introductions link to sources and distinguish cultural traditions from scientific evidence. The guest learning helper was checked with a JADAM origin question.</p>
          <p>A real account transfer and second-device reload still need a disposable authorized account, so testing does not replace a family’s existing garden. The usual Clerk sign-in and owner-only maintenance actions have not been checked.</p>
        </Section>
        <Section title="OVERVIEW">
          <p>The PharmBoi testing suite uses <strong>Vitest</strong> with TypeScript to validate core engine logic across four primary domains. Tests run via <code>bun run test</code> and execute in under 2 seconds.</p>
          <Code>{`# Run all tests
bun run test

# Run a specific test file
bunx vitest run src/test/soilCalculator.test.ts

# Watch mode
bunx vitest --watch`}</Code>
          <p><strong>Test runner:</strong> Vitest 3.x<br />
          <strong>Coverage domains:</strong> Soil calculation, Lunar phase, Crop-zone mapping, Instrument integrity, Companion scoring, Recipe diversity, Succession planning, Auto-generation<br />
          <strong>Total test count:</strong> 100+ unit tests across 11 files<br />
          <strong>Database:</strong> 2,188 crops across 7 Solfeggio zones (100% field population)<br />
          <strong>Crop Library:</strong> 21-column virtualized table (<code>@tanstack/react-virtual</code>) + 27-column CSV export<br />
          <strong>Locking system:</strong> Individual slot locks with LOCK ALL / UNLOCK ALL, synced with manualOverrides<br />
          <strong>Shuffle diversity:</strong> 2-shuffle cooldown with −18/−10 family penalties and cross-slot dedup<br />
          <strong>Descriptions:</strong> 745 curated AI descriptions (Gemini 2.5 Flash) with metadata fallback<br />
          <strong>Data fields:</strong> All AI-batch fields fully populated — growth_habit, scientific_name, planting_season, harvest_days, root_depth_inches, min_container_gal, hardiness zones, companions, descriptions, seed cost, yield</p>
        </Section>

        <Section title="TEST FILE MAP">
          <Code>{`src/test/
├── setup.ts                       — Vitest setup (jsdom environment config)
├── soilCalculator.test.ts         — Soil Mix math & scaling (17 tests)
├── lunarPhase.test.ts             — Moon phase accuracy & gating (12 tests)
├── cropOracle.test.ts             — Zone mapping & chord intervals (11 tests)
├── zoneProtocol.test.ts           — Instrument mapping & octave integrity (8 tests)
├── companionScoring.test.ts       — Antagonist detection & synergy scoring
├── pickRecipe.test.ts             — Diversity enforcement & category limits
├── successionEngine.test.ts       — Rotation planning & nitrogen-fixer bonuses
├── autoGeneration.test.ts         — Brix/Sprinter scoring & vibrational dissonance
├── jazzVoicingFungi.test.ts       — Fungi voicing recommendations
├── birthchart.test.ts             — Astro calculator validation
└── example.test.ts                — Smoke test`}</Code>
        </Section>

        <Section title="1 · SOIL CALCULATOR TESTS">
          <p><strong>File:</strong> <code>src/test/soilCalculator.test.ts</code></p>
          <p><strong>Purpose:</strong> Validates the Master Mix Protocol scaling, Pot Mix Recipe percentages, frequency zone definitions, harmonization rules, and unit formatting functions.</p>
          <Code>{`describe('Soil Calculator Constants')
  ✓ Master Mix has exactly 8 components
  ✓ base reference area is 150 sq ft (60ft × 2.5ft)
  ✓ all 7 frequency zones are defined
  ✓ each frequency zone has a mineral and soil note
  ✓ Pot Mix recipe totals 100%
  ✓ container sizes include standard 1-25 gallon + custom

describe('Soil Mix Scaling')
  ✓ scales Master Mix linearly by area ratio
  ✓ frequency boost doubles specific components
    → Validates 528Hz Solar zone boosts alfalfa & soybean 2×

describe('Harmonization Rules')
  ✓ has at least 5 dependency rules
  ✓ each rule references valid frequency zones
  ✓ 528Hz Solar depends on 396Hz Root

describe('formatQuantity')
  ✓ formats small amounts as tbsp
  ✓ formats sub-quart as cups
  ✓ formats 1+ as quarts

describe('formatVolume')
  ✓ formats small volumes as cups
  ✓ formats larger volumes as gallons`}</Code>
          <p><strong>Key assertion:</strong> The Master Mix scales linearly by area ratio. A 75 sq ft bed (half of the 150 sq ft reference) should yield exactly 0.5× of each component.</p>
        </Section>

        <Section title="2 · LUNAR PHASE TESTS">
          <p><strong>File:</strong> <code>src/test/lunarPhase.test.ts</code></p>
          <p><strong>Purpose:</strong> Ensures the moon phase calculator returns accurate phase labels, zodiac signs, planting type gates (leaf/fruit/root/harvest), and seasonal movement data.</p>
          <Code>{`describe('Lunar Phase Calculator')
  ✓ returns a valid phase object for today
  ✓ returns a valid zodiac sign (12 Western signs)
  ✓ returns a valid planting type (leaf|fruit|harvest|root)
  ✓ seasonal movement has valid structure (phase 0-3)
  ✓ returns consistent results for the same date

describe('isCropLunarReady')
  ✓ harvest phase accepts all crops
  ✓ leaf phase matches leafy greens
  ✓ root phase matches root crops
  ✓ fruit phase matches nightshades

describe('isZoneInSeason')
  ✓ cool octave allows 396Hz (Root zone)
  ✓ cool octave rejects 528Hz (Solar zone)
  ✓ solar peak allows 639Hz (Heart zone)
  ✓ inactive movement allows everything`}</Code>
          <p><strong>Key logic:</strong> The planting type gate uses a category-based matching system. <code>isCropLunarReady('nightshade', 'Tomato', 'fruit')</code> returns <code>true</code> because nightshades are fruit-bearing crops aligned with the fruit planting window.</p>
        </Section>

        <Section title="3 · CROP ORACLE TESTS">
          <p><strong>File:</strong> <code>src/test/cropOracle.test.ts</code></p>
          <p><strong>Purpose:</strong> Tests the pure logic of the Crop Oracle wizard: zone configuration, chord interval system, environment filtering, and pot spacing constraints.</p>
          <Code>{`describe('Crop Oracle Zone Configuration')
  ✓ all 7 zones have unique frequencies
  ✓ all zones have unique notes (C through B)
  ✓ all zones have a name, vibe, and color

describe('Chord Interval System')
  ✓ basic triad has 4 intervals (Root, 3rd, 5th, 7th)
  ✓ pro mode adds 3 more intervals (9th, 11th, 13th)
  ✓ each interval has a unique label and emoji

describe('Environment Configuration')
  ✓ has 5 environment options (pot, raised-bed, farm, high-tunnel, food-forest)
  ✓ pot max spacing is 12 inches

describe('Crop Filtering Logic')
  ✓ filters crops by frequency zone
  ✓ filters crops by chord interval
  ✓ pot mode filters out crops with spacing > 12"`}</Code>
          <p><strong>Key assertion:</strong> Pot mode excludes crops with spacing &gt; 12". This ensures container-inappropriate crops (e.g., Tomato at 24") are filtered out of the recipe builder.</p>
        </Section>

        <Section title="5 · COMPANION SCORING TESTS">
          <p><strong>File:</strong> <code>src/test/companionScoring.test.ts</code></p>
          <p><strong>Purpose:</strong> Validates antagonist detection (Tomato ↔ Potato), explicit companion matching (Tomato → Basil), synergy scoring math, and note generation.</p>
          <Code>{`describe('isAntagonist')
  ✓ detects Tomato ↔ Potato antagonism
  ✓ returns false for non-antagonist pairs

describe('isExplicitCompanion')
  ✓ detects Tomato → Basil companion (A lists B)
  ✓ returns false for unrelated crops

describe('companionScore')
  ✓ returns 0 when placed list is empty
  ✓ positive score for explicit companions
  ✓ negative score for antagonists

describe('getSynergyNotes')
  ✓ returns companion note for explicit companions`}</Code>
        </Section>

        <Section title="6 · PICK RECIPE TESTS">
          <p><strong>File:</strong> <code>src/test/pickRecipe.test.ts</code></p>
          <p><strong>Purpose:</strong> Tests diversity enforcement in the recipe picker — family deduplication, category limits, and the 2-shuffle cooldown penalty system.</p>
          <Code>{`describe('Pick Recipe Diversity')
  ✓ enforces family deduplication across slots
  ✓ applies -18 penalty for most recent shuffle families
  ✓ applies -10 penalty for 2nd-to-last shuffle
  ✓ applies -10 cross-slot penalty within same recipe
  ✓ uses word-boundary regex to prevent false positives`}</Code>
        </Section>

        <Section title="7 · SUCCESSION ENGINE TESTS">
          <p><strong>File:</strong> <code>src/test/successionEngine.test.ts</code></p>
          <p><strong>Purpose:</strong> Validates succession planning logic including rotation recommendations, nitrogen-fixer bonuses, and seasonal timing.</p>
          <Code>{`describe('suggestSuccession')
  ✓ returns empty for empty crop list
  ✓ applies nitrogen-fixer bonus to following crop
  ✓ respects rotation intervals`}</Code>
        </Section>

        <Section title="8 · AUTO GENERATION TESTS">
          <p><strong>File:</strong> <code>src/test/autoGeneration.test.ts</code></p>
          <p><strong>Purpose:</strong> Tests the auto-population scoring engine including Brix target scoring, Sprinter/early-harvest bonuses, and vibrational dissonance detection.</p>
          <Code>{`describe('Auto Generation Scoring')
  ✓ scores crops by Brix target alignment
  ✓ applies Sprinter bonus for fast-harvest crops
  ✓ detects vibrational dissonance across zones`}</Code>
        </Section>

        <Section title="4 · ZONE PROTOCOL TESTS">
          <p><strong>File:</strong> <code>src/test/zoneProtocol.test.ts</code></p>
          <p><strong>Purpose:</strong> Validates the instrument-to-crop mapping integrity and verifies the 7-zone octave is complete and monotonically increasing.</p>
          <Code>{`describe('Zone Protocol Data Integrity')
  ✓ instrument mapping has entries for all major crop families
  ✓ each mapping has a valid instrument type
    → Valid: Electric Guitar, Percussion/Drums, Horn Section,
      Bass/Sub-Frequency, Synthesizers/Keys
  ✓ each mapping has frequency affinities within valid range
  ✓ each mapping has crops, a role, and a color (HSL format)

describe('7-Zone Octave Completeness')
  ✓ has exactly 7 zones
  ✓ frequencies increase monotonically (396→963)
  ✓ notes span C through B (the musical octave)`}</Code>
        </Section>

        <Section title="DATA CONTRACTS">
          <p>The tests enforce these critical data contracts:</p>
          <Code>{`┌──────────────────────┬─────────────────────────────────────┐
│ Contract             │ Enforcement                         │
├──────────────────────┼─────────────────────────────────────┤
│ 7 Solfeggio zones    │ Exact set: 396,417,528,639,741,     │
│                      │ 852,963                              │
├──────────────────────┼─────────────────────────────────────┤
│ Musical octave       │ Notes C→B in ascending Hz order      │
├──────────────────────┼─────────────────────────────────────┤
│ 8 soil components    │ Master Mix Protocol length = 8       │
├──────────────────────┼─────────────────────────────────────┤
│ 150 sq ft reference  │ BASE_AREA_SQ_FT = 150               │
├──────────────────────┼─────────────────────────────────────┤
│ Pot Mix = 100%       │ Sum of all percentages = 100         │
├──────────────────────┼─────────────────────────────────────┤
│ 4 planting types     │ leaf, fruit, harvest, root           │
├──────────────────────┼─────────────────────────────────────┤
│ 7 chord intervals    │ Root,3rd,5th,7th,9th,11th,13th      │
├──────────────────────┼─────────────────────────────────────┤
│ 5 environments       │ pot, raised-bed, farm, high-tunnel,  │
│                      │ food-forest                          │
├──────────────────────┼─────────────────────────────────────┤
│ Pot spacing limit    │ POT_MAX_SPACING = 12 inches          │
├──────────────────────┼─────────────────────────────────────┤
│ HSL color format     │ All zone colors match /^hsl\\(/       │
├──────────────────────┼─────────────────────────────────────┤
│ 16 growth habits     │ tree, shrub, bush, vine, herb, etc.  │
├──────────────────────┼─────────────────────────────────────┤
│ Canonical zone colors│ 7 hex values: #FF0000 → #8B00FF      │
├──────────────────────┼─────────────────────────────────────┤
│ 2,188 total crops    │ All zones populated, no gaps          │
├──────────────────────┼─────────────────────────────────────┤
│ Shuffle diversity    │ −18/−10 family penalties, 2-shuffle   │
│                      │ cooldown, cross-slot dedup             │
├──────────────────────┼─────────────────────────────────────┤
│ Locking system       │ lockedSlots Set + manualOverrides obj │
│                      │ synced on lock/unlock                  │
├──────────────────────┼─────────────────────────────────────┤
│ Companion scoring    │ antagonist detection, synergy math,   │
│                      │ explicit companion matching             │
├──────────────────────┼─────────────────────────────────────┤
│ Discovery system     │ 6 trackable items (5 pages + 1        │
│                      │ feature), localStorage persistence     │
├──────────────────────┼─────────────────────────────────────┤
│ Discovery hints      │ Contextual navigation hints,           │
│                      │ 12s auto-hide, sessionStorage dismiss   │
├──────────────────────┼─────────────────────────────────────┤
│ Progress ring        │ SVG ring on SovereignEmblemLink,       │
│                      │ celebration at 100%                     │
└──────────────────────┴─────────────────────────────────────┘`}</Code>
        </Section>

        <Section title="EDGE FUNCTION TESTS">
          <p>12 edge functions handle batch AI data population across 2,188 crops:</p>
          <Code>{`Supported functions:
  populate-crop-data        — growth_habit, scientific_name, etc.
  populate-descriptions     — AI-generated descriptions (Gemini 2.5 Flash)
  populate-companions       — Companion crop relationships
  populate-hardiness        — USDA hardiness zone ranges
  populate-harvest-days     — Days to harvest
  populate-seasons          — Planting season arrays
  populate-seed-cost        — Seed cost estimates
  populate-spacing          — Plant spacing data
  populate-yield            — Yield per plant estimates
  populate-tropical-crops   — Tropical crop additions
  populate-scientific-names — Scientific name population (legacy)
  griot-oracle              — AI advisor (Lovable AI gateway)

Status: All fields 100% populated across 2,188 crops.
Descriptions: 745 curated (AI-generated), remainder uses metadata fallback.`}</Code>
        </Section>

        <Section title="ADDING NEW TESTS">
          <p>Follow this pattern to add tests for new features:</p>
          <Code>{`// src/test/myFeature.test.ts
import { describe, it, expect } from 'vitest';

describe('My Feature', () => {
  it('does what it should', () => {
    const result = myFunction(input);
    expect(result).toBe(expectedOutput);
  });
});

// Naming conventions:
// - Pure logic: [feature].test.ts
// - React components: [Component].test.tsx
// - Place all tests in src/test/`}</Code>
          <p><strong>Best practices:</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Test pure functions, not React rendering</li>
            <li>Use mock data that mirrors the real database schema</li>
            <li>Validate data contracts (exact counts, valid ranges, required fields)</li>
            <li>Test boundary conditions (empty arrays, null inputs, edge frequencies)</li>
            <li>Include growth_habit and container sizing in crop fixture data</li>
          </ul>
        </Section>

        <Section title="CI / CD INTEGRATION">
          <Code>{`# package.json script
"test": "vitest run"

# Vitest config (vitest.config.ts)
- Uses vite.config.ts resolve aliases (@/ → src/)
- Runs in jsdom environment (via setup.ts)
- No coverage threshold configured (add as needed)

# Recommended CI step:
steps:
  - run: bun install
  - run: bun run test`}</Code>
        </Section>

        <p className="text-center font-['Space_Mono'] text-[10px] mt-8" style={{ color: 'hsl(var(--muted-foreground))' }}>
          PharmBoi Testing Suite Docs • v4.0 • {new Date().toISOString().split('T')[0]}
        </p>
      </main>
    </div>
  );
};

export default TestingSuiteDocs;
