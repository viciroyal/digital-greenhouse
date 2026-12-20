import { useState } from 'react';
import { Picture, type PictureName } from '@/components/layout/gardenPictures';
import { OpenCloseButton, PictureButton, PictureLine } from '@/components/layout/toolParts';

interface ProSuppliersPanelProps {
  zoneColor: string;
  zoneName: string;
}

type Category = 'gaLocal' | 'seeds' | 'coverCrops' | 'irrigation' | 'soilLabs' | 'inputs' | 'biocontrol';

const CATEGORIES: { id: Category; label: string; picture: PictureName; about: string }[] = [
  { id: 'gaLocal', label: 'Helpers in Georgia', picture: 'shop', about: 'Groups and shops in the state of Georgia.' },
  { id: 'seeds', label: 'Seeds and small plants', picture: 'propagation', about: 'Places that sell seeds.' },
  { id: 'coverCrops', label: 'Plants that cover soil', picture: 'cover', about: 'Cover plants grow over bare soil to protect it.' },
  { id: 'irrigation', label: 'Watering tools', picture: 'watering', about: 'Drip watering sends water slowly to plant roots.' },
  { id: 'soilLabs', label: 'Soil tests', picture: 'test', about: 'A soil test shows what is in the soil.' },
  { id: 'inputs', label: 'Plant food and tools', picture: 'goods', about: 'Things a grown-up may add to soil, and garden tools.' },
  { id: 'biocontrol', label: 'Helpful bugs', picture: 'scent', about: 'Some bugs eat the bugs that hurt plants.' },
];

/** `does` and `good` are plain-word notes for families. Names and links are the shops' own. */
const SUPPLIERS: Record<Category, { name: string; url?: string; does: string; good: string }[]> = {
  gaLocal: [
    { name: 'Georgia Organics', url: 'https://georgiaorganics.org', does: 'Helps Georgia farmers with learning, grants and local food.', good: 'Georgia farmers' },
    { name: 'Rodale Institute SE', url: 'https://rodaleinstitute.org/about/facilities-and-campuses/regional-resource-centers/southeast-organic-center/', does: 'A research and learning center for organic farming in Chattahoochee Hills.', good: 'Organic farming research' },
    { name: 'EcoGEM Atlanta', url: 'https://www.eco-gem.com/gypsum-atlanta-ga/', does: 'Sells gypsum, a mineral some growers add to soil. Listed for organic use.', good: 'Gypsum and calcium' },
    { name: 'Food Well Alliance', url: 'https://www.foodwellalliance.org', does: 'Gives garden grants, compost and classes around Atlanta.', good: 'Atlanta community gardens' },
    { name: 'UGA Extension', url: 'https://extension.uga.edu', does: 'Offers soil tests, bug and plant help, and growing guides for each Georgia county.', good: 'Soil tests and growing guides' },
    { name: 'Levity Farms', url: 'https://www.levityfarms.com', does: 'A Georgia farm. Families can sign up for a share of its harvest.', good: 'Farm food shares' },
    { name: 'Standard Feed & Seed', does: 'A local farm supply store. 2339 Brannen Rd SE, Atlanta GA 30316. Phone (404) 241-6922.', good: 'Local farm supplies' },
    { name: 'Gangstas to Growers', url: 'https://www.gangstastogrowers.com', does: 'Worker-owned groups that give farming jobs to young people, including young people leaving prison.', good: 'Youth farm jobs' },
    { name: 'BluRoots Foundation', url: 'https://blurootsfoundation.org', does: 'Teaches community gardening, food access and wellness with local partners.', good: 'Gardens and wellness' },
    { name: 'Athens Land Trust', url: 'https://athenslandtrust.org', does: 'Supports farmers and community gardens across Georgia.', good: 'Protecting land' },
    { name: 'West GA Farmers Co-op', url: 'https://growwestga.coop', does: 'A farmers’ group in West Georgia. It started in 1966.', good: 'Farmers working together' },
    { name: 'The Common Market GA', url: 'https://www.thecommonmarket.org', does: 'Brings food from local farms to Atlanta organizations.', good: 'Local food delivery' },
    { name: 'USDA NRCS', url: 'https://www.nrcs.usda.gov', does: 'A United States government service. It gives soil maps, grants and advice to farmers.', good: 'Government help for land care' },
  ],
  seeds: [
    { name: 'Georgia Seed & Garden', url: 'https://georgiaseeds.com', does: 'Sells heirloom seeds with growing steps for Georgia. Heirloom seeds are old kinds saved by families.', good: 'Georgia seeds' },
    { name: 'Southern Exposure Seed Exchange', url: 'https://www.southernexposure.com', does: 'Sells heirloom seeds grown for the South. Teaches seed saving.', good: 'Southern seeds' },
    { name: 'Sow True Seed', url: 'https://sowtrueseed.com', does: 'Sells organic seeds for the Southeast. Based in the Appalachian mountains.', good: 'Southeast organic seeds' },
    { name: 'Seed Savers Exchange', url: 'https://www.seedsavers.org', does: 'Keeps and shares more than 20,000 rare heirloom seed kinds.', good: 'Saving seeds' },
    { name: 'Fruition Seeds', url: 'https://www.fruitionseeds.com', does: 'Sells organic seeds with detailed growing guides.', good: 'Growing guides' },
  ],
  irrigation: [
    { name: 'DripWorks', url: 'https://www.dripworks.com', does: 'Sells drip watering kits, timers and parts.', good: 'Drip watering kits' },
    { name: 'Drip Depot', url: 'https://www.dripdepot.com', does: 'Sells lower-cost drip tape and small sprinklers.', good: 'Lower-cost drip watering' },
    { name: 'Jain Irrigation', url: 'https://www.jainsusa.com', does: 'Sells drip watering tape made for farms.', good: 'Farm-size watering' },
    { name: 'Netafim', url: 'https://www.netafimusa.com', does: 'Sells exact drip watering for covered growing tunnels and fields.', good: 'Exact watering' },
  ],
  soilLabs: [
    { name: 'Logan Labs', url: 'https://www.loganlabs.com', does: 'Tests soil and plant leaves for minerals.', good: 'Mineral tests' },
    { name: 'A&L Great Lakes', url: 'https://www.algreatlakes.com', does: 'Tests soil, plant leaves and water.', good: 'Many kinds of tests' },
    { name: 'Earthfort (formerly SFI)', url: 'https://earthfort.com', does: 'Tests the tiny living things in soil, such as bacteria and fungi.', good: 'Soil life tests' },
    { name: 'Ward Labs', url: 'https://www.wardlab.com', does: 'Lower-cost basic soil and water tests.', good: 'Lower-cost tests' },
  ],
  inputs: [
    { name: 'Seven Springs Farm', url: 'https://www.7springsfarm.com', does: 'Sells minerals, leaf sprays and fish-based plant food.', good: 'Minerals' },
    { name: 'Build-A-Soil', url: 'https://www.buildasoil.com', does: 'Sells soil kits, worm castings and cover seed. Worm castings are worm droppings that feed soil.', good: 'Living soil' },
    { name: 'Fedco OGS', url: 'https://www.fedcoseeds.com/ogs', does: 'Sells organic plant food in large amounts. Items are listed for organic use.', good: 'Northeast supplies' },
    { name: 'KIS Organics', url: 'https://www.kisorganics.com', does: 'Sells biochar and soil mixes that only need water. Biochar is charcoal made for soil.', good: 'Soil mixes' },
    { name: 'Redmond Minerals', url: 'https://www.redmond.life', does: 'Sells salt, volcanic soil conditioner and mineral clay.', good: 'Minerals needed in small amounts' },
    { name: 'Neversink Tools', url: 'https://neversinktools.com', does: 'Sells hand tools for growing without digging up the soil.', good: 'No-dig tools' },
  ],
  biocontrol: [
    { name: 'Arbico Organics', url: 'https://www.arbico-organics.com', does: 'Sells helpful insects and organic bug control.', good: 'Helpful insects' },
    { name: 'Koppert Biological', url: 'https://www.koppert.com', does: 'Sells helpful mites and tiny wasps for large growers.', good: 'Large growers' },
    { name: 'Insect Lore / BIOLINE', url: 'https://www.biolineagrosciences.com', does: 'Sells helpful insects for greenhouses and growing tunnels.', good: 'Greenhouses' },
    { name: 'Peaceful Valley (PVFS)', url: 'https://www.groworganic.com', does: 'Sells helpful insects, organic sprays and cover seed.', good: 'Organic supplies' },
  ],
  coverCrops: [
    { name: 'Green Cover Seed', url: 'https://www.greencoverseed.com', does: 'Sells mixes of cover plants and has a mix calculator.', good: 'Custom mixes' },
    { name: 'Southern Cover Crops', url: 'https://southerncovercrops.com', does: 'Sells cover seed for the Southeast, such as crimson clover, sunn hemp and cowpeas.', good: 'Southern cover plants' },
    { name: 'Albert Lea Seed', url: 'https://www.alseed.com', does: 'Sells cover seed and flower mixes for bees, with organic choices.', good: 'Large amounts of seed' },
    { name: 'Welter Seed & Honey', url: 'https://www.welterseed.com', does: 'Sells cover plants, native grasses and wildflower mixes.', good: 'Homes for bees and butterflies' },
    { name: 'King\'s AgriSeeds', url: 'https://www.kingsagriseeds.com', does: 'Sells cover plant and animal-feed mixes.', good: 'No-dig mixes' },
  ],
};

const ProSuppliersPanel = (_props: ProSuppliersPanelProps) => {
  const [open, setOpen] = useState(true);
  const [activeCategory, setActiveCategory] = useState<Category>('irrigation');
  const category = CATEGORIES.find(c => c.id === activeCategory)!;

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 text-base leading-relaxed">
      <OpenCloseButton open={open} name="the shop list" onClick={() => setOpen(!open)} />
      {open && <div className="space-y-3">
        <p>Choose one kind of supply. Then read the list.</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => <PictureButton key={cat.id} picture={cat.picture} chosen={activeCategory === cat.id} onClick={() => setActiveCategory(cat.id)}>{cat.label}</PictureButton>)}
        </div>
        <section aria-label={category.label} className="space-y-3">
          <h5 className="flex items-center gap-2 text-lg font-semibold"><Picture name={category.picture} />{category.label}</h5>
          <p>{category.about}</p>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SUPPLIERS[activeCategory].map(supplier => <li key={supplier.name} className="space-y-1 rounded-xl border border-border p-3">
              <p className="font-semibold">{supplier.name}</p>
              <p><strong>What it does:</strong> {supplier.does}</p>
              <p><strong>Good for:</strong> {supplier.good}</p>
              {supplier.url && <a className="inline-flex min-h-11 items-center gap-2 text-primary underline" href={supplier.url} target="_blank" rel="noopener noreferrer"><Picture name="link" />Open the {supplier.name} website</a>}
            </li>)}
          </ul>
        </section>
        <PictureLine picture="test" className="rounded-xl bg-secondary p-3">Get a soil test before you buy anything to add to the soil. Logan Labs and Earthfort are two test labs. Buy only what the test shows the soil needs.</PictureLine>
      </div>}
    </div>
  );
};

export default ProSuppliersPanel;
