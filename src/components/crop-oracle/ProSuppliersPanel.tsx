import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Droplets, FlaskConical, Bug, Shovel, ExternalLink, Globe, Leaf } from 'lucide-react';

interface ProSuppliersPanelProps {
  zoneColor: string;
  zoneName: string;
}

type Category = 'gaLocal' | 'seeds' | 'coverCrops' | 'irrigation' | 'soilLabs' | 'inputs' | 'biocontrol';

const CATEGORIES: { id: Category; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'gaLocal', label: 'GA LOCAL', icon: <Globe className="w-3.5 h-3.5" />, color: 'hsl(var(--muted-foreground))' },
  { id: 'seeds', label: 'SEEDS & STARTS', icon: <Shovel className="w-3.5 h-3.5" />, color: 'hsl(var(--muted-foreground))' },
  { id: 'coverCrops', label: 'COVER CROPS', icon: <Leaf className="w-3.5 h-3.5" />, color: 'hsl(var(--muted-foreground))' },
  { id: 'irrigation', label: 'IRRIGATION & DRIP', icon: <Droplets className="w-3.5 h-3.5" />, color: 'hsl(var(--muted-foreground))' },
  { id: 'soilLabs', label: 'SOIL TESTING LABS', icon: <FlaskConical className="w-3.5 h-3.5" />, color: 'hsl(var(--muted-foreground))' },
  { id: 'inputs', label: 'ORGANIC INPUTS', icon: <Shovel className="w-3.5 h-3.5" />, color: 'hsl(var(--muted-foreground))' },
  { id: 'biocontrol', label: 'BIOCONTROL & IPM', icon: <Bug className="w-3.5 h-3.5" />, color: 'hsl(var(--muted-foreground))' },
];

const SUPPLIERS: Record<Category, { name: string; url?: string; note: string; specialty: string }[]> = {
  gaLocal: [
    { name: 'Georgia Organics', url: 'https://georgiaorganics.org', note: 'Farmer services, grants, accelerator program & local food network', specialty: 'GA farmer hub' },
    { name: 'Rodale Institute SE', url: 'https://rodaleinstitute.org/about/facilities-and-campuses/regional-resource-centers/southeast-organic-center/', note: 'Southeast Organic Center in Chattahoochee Hills — research & education', specialty: 'Organic research' },
    { name: 'EcoGEM Atlanta', url: 'https://www.eco-gem.com/gypsum-atlanta-ga/', note: 'OMRI-certified gypsum, soil conditioner for regenerative & organic ag', specialty: 'Gypsum & calcium' },
    { name: 'Food Well Alliance', url: 'https://www.foodwellalliance.org', note: 'Community garden grants, compost deliveries, workshops in metro ATL', specialty: 'ATL gardens' },
    { name: 'UGA Extension', url: 'https://extension.uga.edu', note: 'Free soil testing, pest ID, and county-specific growing guides for GA', specialty: 'Free soil tests' },
    { name: 'Levity Farms', url: 'https://www.levityfarms.com', note: 'Local GA farm offering CSA shares — support regenerative land stewards', specialty: 'GA CSA' },
    { name: 'Standard Feed & Seed', note: '2339 Brannen Rd SE, Atlanta GA 30316 • (404) 241-6922 — local farm supply store', specialty: 'Local farm supply' },
    { name: 'Gangstas to Growers', url: 'https://www.gangstastogrowers.com', note: 'Worker-owned cooperatives — agriculture opportunities for at-risk & formerly incarcerated youth', specialty: 'Youth ag co-ops' },
    { name: 'BluRoots Foundation', url: 'https://blurootsfoundation.org', note: 'Community gardening, food access & wellness education through local partnerships', specialty: 'Wellness & gardens' },
    { name: 'Athens Land Trust', url: 'https://athenslandtrust.org', note: 'Farmer network, community gardens & CNG-certified farm support across GA', specialty: 'Land conservation' },
    { name: 'West GA Farmers Co-op', url: 'https://growwestga.coop', note: 'Founded 1966 — sustainable agriculture cooperative serving West Georgia', specialty: 'Farmer co-op' },
    { name: 'The Common Market GA', url: 'https://www.thecommonmarket.org', note: 'Values-based food distribution connecting local farms to Atlanta institutions', specialty: 'Food hub' },
    { name: 'USDA NRCS', url: 'https://www.nrcs.usda.gov', note: 'Conservation programs, soil surveys, EQIP grants & technical assistance for farmers', specialty: 'Federal conservation' },
  ],
  seeds: [
    { name: 'Georgia Seed & Garden', url: 'https://georgiaseeds.com', note: 'GA-specific growing instructions with heirloom & open-pollinated seed', specialty: 'GA heirloom' },
    { name: 'Southern Exposure Seed Exchange', url: 'https://www.southernexposure.com', note: 'Heritage & heirloom varieties bred for the South — seed saving focus', specialty: 'Southern heritage' },
    { name: 'Sow True Seed', url: 'https://sowtrueseed.com', note: 'Appalachian-based, open-pollinated & organic seed for SE climate', specialty: 'SE organic seed' },
    { name: 'Seed Savers Exchange', url: 'https://www.seedsavers.org', note: 'Heirloom seed library — preserving 20,000+ rare & heritage varieties', specialty: 'Seed sovereignty' },
    { name: 'Fruition Seeds', url: 'https://www.fruitionseeds.com', note: 'Organic seeds with detailed growing guides & variety trial data', specialty: 'Growing guides' },
  ],
  irrigation: [
    { name: 'DripWorks', url: 'https://www.dripworks.com', note: 'Full drip irrigation kits, timers & fittings', specialty: 'Drip systems' },
    { name: 'Drip Depot', url: 'https://www.dripdepot.com', note: 'Affordable drip tape, emitters & micro-sprinklers', specialty: 'Budget drip' },
    { name: 'Jain Irrigation', url: 'https://www.jainsusa.com', note: 'Commercial-grade drip tape & micro-irrigation', specialty: 'Farm scale' },
    { name: 'Netafim', url: 'https://www.netafimusa.com', note: 'Precision drip irrigation for high tunnel & field', specialty: 'Precision ag' },
  ],
  soilLabs: [
    { name: 'Logan Labs', url: 'https://www.loganlabs.com', note: 'Standard & Mehlich-3 soil tests, tissue analysis', specialty: 'Mineral balancing' },
    { name: 'A&L Great Lakes', url: 'https://www.algreatlakes.com', note: 'Comprehensive soil, plant tissue & water testing', specialty: 'Full spectrum' },
    { name: 'Earthfort (formerly SFI)', url: 'https://earthfort.com', note: 'Soil food web / biological assay — bacteria, fungi ratios', specialty: 'Biology testing' },
    { name: 'Ward Labs', url: 'https://www.wardlab.com', note: 'Affordable baseline soil & water tests', specialty: 'Budget testing' },
  ],
  inputs: [
    { name: 'Seven Springs Farm', url: 'https://www.7springsfarm.com', note: 'Minerals, foliar sprays, bio-stimulants, fish hydrolysate', specialty: 'Mineral programs' },
    { name: 'Build-A-Soil', url: 'https://www.buildasoil.com', note: 'Living soil kits, worm castings, cover crop seed, amendments', specialty: 'Living soil' },
    { name: 'Fedco OGS', url: 'https://www.fedcoseeds.com/ogs', note: 'OMRI-listed organic fertilizers & amendments, bulk pricing', specialty: 'Northeast supply' },
    { name: 'KIS Organics', url: 'https://www.kisorganics.com', note: 'Biochar, nutrient packs, water-only soil mixes', specialty: 'No-till soil' },
    { name: 'Redmond Minerals', url: 'https://www.redmond.life', note: 'Real Salt, volcanic conditioner, trace mineral clay', specialty: 'Trace minerals' },
    { name: 'Neversink Tools', url: 'https://neversinktools.com', note: 'No-till market garden tools — tilthers, broadforks, bed prep & harvest gear', specialty: 'No-till tools' },
  ],
  biocontrol: [
    { name: 'Arbico Organics', url: 'https://www.arbico-organics.com', note: 'Beneficial insects, nematodes, organic pest control', specialty: 'Full IPM catalog' },
    { name: 'Koppert Biological', url: 'https://www.koppert.com', note: 'Commercial biocontrol — predatory mites, parasitic wasps', specialty: 'Commercial IPM' },
    { name: 'Insect Lore / BIOLINE', url: 'https://www.biolineagrosciences.com', note: 'Greenhouse-grade biocontrol for high tunnel production', specialty: 'High tunnel IPM' },
    { name: 'Peaceful Valley (PVFS)', url: 'https://www.groworganic.com', note: 'Beneficial insects, organic sprays, cover crop seed', specialty: 'Organic supply' },
  ],
  coverCrops: [
    { name: 'Green Cover Seed', url: 'https://www.greencoverseed.com', note: 'Multi-species cover crop mixes, soil health blends & SmartMix calculator', specialty: 'Custom mixes' },
    { name: 'Southern Cover Crops', url: 'https://southerncovercrops.com', note: 'SE-adapted cover crop seed — crimson clover, sunn hemp, cowpeas & more', specialty: 'Southern varieties' },
    { name: 'Albert Lea Seed', url: 'https://www.alseed.com', note: 'Cover crop seed, pollinator mixes & organic options with bulk pricing', specialty: 'Bulk cover seed' },
    { name: 'Welter Seed & Honey', url: 'https://www.welterseed.com', note: 'Cover crops, native grasses & wildflower mixes for pollinator habitat', specialty: 'Pollinator habitat' },
    { name: 'King\'s AgriSeeds', url: 'https://www.kingsagriseeds.com', note: 'High-performance cover crop blends, forage mixes & no-till solutions', specialty: 'No-till blends' },
  ],
};

const ProSuppliersPanel = ({ zoneColor, zoneName }: ProSuppliersPanelProps) => {
  const [open, setOpen] = useState(true);
  const [activeCategory, setActiveCategory] = useState<Category>('irrigation');

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
      }}
    >
      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-3 flex items-center gap-2 text-left"
      >
        <Shovel className="w-4 h-4" style={{ color: 'hsl(var(--foreground))' }} />
        <span className="text-sm font-body tracking-wider" style={{ color: 'hsl(var(--foreground))' }}>
          Get supplies with a grown-up
        </span>
        <ChevronDown
          className="w-3 h-3 ml-auto transition-transform"
          style={{
            color: 'hsl(var(--muted-foreground))',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3" style={{ borderTop: '1px solid hsl(var(--border))' }}>

              {/* Category tabs */}
              <div className="flex flex-wrap gap-1.5 pt-3">
                {CATEGORIES.map(cat => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-body tracking-wide transition-all"
                      style={{
                        background: isActive ? `${cat.color}15` : 'hsl(var(--card))',
                        border: `1.5px solid ${isActive ? cat.color : 'hsl(var(--foreground))'}`,
                        color: isActive ? cat.color : 'hsl(var(--muted-foreground))',
                        boxShadow: isActive ? `0 0 10px ${cat.color}15` : 'none',
                      }}
                    >
                      {cat.icon}
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Supplier cards */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                >
                  {SUPPLIERS[activeCategory].map(supplier => {
                    const catColor = CATEGORIES.find(c => c.id === activeCategory)?.color || 'hsl(var(--foreground))';
                    const Wrapper = supplier.url ? 'a' : 'div';
                    const linkProps = supplier.url ? { href: supplier.url, target: '_blank' as const, rel: 'noopener noreferrer' } : {};
                    return (
                      <Wrapper
                        key={supplier.name}
                        {...linkProps}
                        className="group px-3 py-2.5 rounded-lg transition-all hover:scale-[1.01]"
                        style={{
                          background: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                        }}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-body font-bold" style={{ color: catColor }}>
                            {supplier.name}
                          </span>
                          {supplier.url && (
                            <ExternalLink
                              className="w-2.5 h-2.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                              style={{ color: 'hsl(var(--muted-foreground))' }}
                            />
                          )}
                        </div>
                        <p className="text-sm font-body leading-relaxed" style={{ color: 'hsl(var(--muted-foreground))' }}>
                          {supplier.note}
                        </p>
                        <span
                          className="inline-block mt-1 px-1.5 py-0.5 rounded text-sm font-body"
                          style={{
                            background: `${catColor}10`,
                            color: `${catColor}`,
                            border: `1px solid ${catColor}25`,
                          }}
                        >
                          {supplier.specialty}
                        </span>
                      </Wrapper>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              {/* Pro tip */}
              <div className="p-2.5 rounded-lg" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
                <span className="text-sm font-body tracking-widest block mb-1" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  💡 PRO TIP
                </span>
                <p className="text-sm font-body leading-relaxed" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  Get a soil test from Logan Labs or Earthfort <span className="font-bold">before</span> ordering amendments.
                  Match your inputs to actual deficiencies — not guesswork. A $30 test can save $300 in wrong amendments.
                </p>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProSuppliersPanel;
