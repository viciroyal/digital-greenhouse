import FarmingMethods from '@/components/crop-oracle/FarmingMethods';
import PageHeader from '@/components/layout/PageHeader';
import TaskDialog from '@/components/layout/TaskDialog';
import { useSceneTask } from '@/components/layout/useSceneTask';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/* ─── Collapsible Section ─── */
const Section = ({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) => {
  const [task, setTask] = useSceneTask([title]);
  return <>
    <button className="help-topic-button scene-button justify-start text-left w-full min-h-16 mb-3 no-print" onClick={() => setTask(title)}><span aria-hidden="true" className="mr-3">{emoji}</span>{title}</button>
    <TaskDialog open={task === title} title={title} first="Read this topic." then="Press Close to choose another topic." firstPicture="help" onClose={() => setTask(null)}><div className="text-base leading-relaxed space-y-3">{children}</div></TaskDialog>
    <section className="hidden print:block mb-5"><h2 className="text-xl font-bold">{title}</h2>{children}</section>
  </>;
};

const UserGuide = () => {
  const navigate = useNavigate();

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="help-page min-h-screen" style={{ background: 'hsl(var(--background))' }}>
      {/* Print styles */}
      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print\\:block { display: block !important; }
          .print\\:border-muted { border-color: #ccc !important; }
          .print\\:py-2 { padding-top: 0.5rem !important; padding-bottom: 0.5rem !important; }
          * { color: #222 !important; background: white !important; }
        }
      `}</style>

      <PageHeader title="Help" onBack={() => navigate(-1)} />

      <main className="page-shell py-4 sm:py-8">
        <h1 className="font-['Chewy'] text-3xl md:text-4xl text-center mb-2" style={{ color: 'hsl(var(--foreground))' }}>
          Garden Help
        </h1>
        <p className="text-center font-['Space_Mono'] text-sm mb-4" style={{ color: 'hsl(var(--muted-foreground))' }}>
          Choose a topic. Read one thing at a time.
        </p>
        <div className="no-print flex justify-center mb-4 sm:mb-8">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-5 min-h-11 rounded-full text-base font-semibold"
            style={{ background: 'hsl(var(--secondary))', color: 'hsl(var(--foreground))' }}
          >
            <Download className="w-5 h-5" aria-hidden="true" /> Export PDF
          </button>
        </div>

        <Section title="How this app works — for grown-ups" emoji="🧩">
          <p>This app is built to be calm and predictable for autistic children and for every child.</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Calm screens.</strong> Nothing moves, flashes or plays sound by itself. Things change only when a button is pressed. Messages appear in one place at the bottom and stay until <strong>OK</strong> is pressed.</li>
            <li><strong>Pictures with words.</strong> One picture always means one thing. The four steps, pop-up buttons, tool lists and the buttons inside each tool show a picture beside the word. A chosen button also says <strong>Chosen</strong>.</li>
            <li><strong>Read it to me.</strong> The button is in the same place on every page and pop-up. It uses the voice built into your device, so the voice can sound different on another device. It is not shown if the device has no voice.</li>
            <li><strong>First, then.</strong> Every garden screen and pop-up starts with what to do first and what comes after. Every pop-up ends with <strong>What happens next</strong>.</li>
            <li><strong>The same order every time.</strong> A tool pop-up always shows: the farming story, First and Then, the job, What happens next, Close.</li>
            <li><strong>Hands in the soil.</strong> Each step has a <strong>Go and do it</strong> card with one real garden job, what to bring, and how it may feel to touch. The child comes back to tick it.</li>
          </ul>
          <p>You know your child best. Skip any job, read at your own pace, and let your child wear gloves or use a tool if touching soil is uncomfortable.</p>
        </Section>
        <Section title="Saving without signing in" emoji="🌱">
          <p>Every garden tool works without an account. Tap <strong>Save bed settings</strong> to keep your beds, plants, size, spacing, and marks. Tap <strong>Save spot</strong> for planted ticks, notes, and photos. Jobs, shopping ticks, soil settings, saved plans, and lessons can stay on this device too.</p>
          <p>This garden stays in this browser. Clearing browser data removes it. People using this browser can see it. Device saving does not mean every page works without internet.</p>
          <p>Open <strong>My garden</strong> for settings. Signing in is optional for opening your garden on other devices. After signing in, choose whether to copy the device garden or open the account garden. Nothing is uploaded until you choose. If both have gardens, copying the device garden replaces the account garden; the device copy remains.</p>
          <p>Garden learning records your personal notes and files, not a review or certification. Cultural traditions and scientific evidence are explained separately.</p>
        </Section>
        <Section title="Farming methods & cultures" emoji="🌍"><FarmingMethods /></Section>
        <div className="rounded-2xl border border-border bg-card p-4 mb-5 text-foreground">
          <h2 className="text-xl font-bubble mb-2">Start here</h2>
          <p className="text-base">Pick your space. Pick your sunshine. Pick what you like. See your garden.</p>
          <p className="text-base mt-2">Your garden plan has four steps: <strong>1 Plan</strong>, <strong>2 Get ready</strong>, <strong>3 Plant</strong>, and <strong>4 Care</strong>. A finished step gets a tick.</p>
          <p className="text-base mt-2">Look for the <strong>First</strong> and <strong>Then</strong> boxes under your garden picture. First tells you one thing to do now. Then tells you what comes after. The step you are on says <strong>Now</strong>. Tap any step to open its job, or tap <strong>More tools</strong> to see everything.</p>
          <p className="text-base mt-2">Press <strong>Read it to me</strong> to hear the words on a page. Press <strong>Stop reading</strong> to stop. The app never talks by itself.</p>
          <p className="text-base mt-2">Close a pop-up to see your garden. Save bed settings to update the picture.</p>
        </div>
        <h2 className="section-title mt-6 mb-1 no-print">1 Plan</h2>
        <p className="page-note mb-3 no-print">Choose your space, your plants and your bed size.</p>
        <div className="scene-topic-grid">
        <Section title="What Is This App?" emoji="🤔">
          <p>PharmBoi helps children and families <strong>learn to grow food and care for living soil</strong>. Pick your plants, plan their spaces, plant with a grown-up, and care for your garden. Explore regenerative agriculture and the cultures that teach us different ways to grow.</p>
          <p>The app also uses <strong>music ideas</strong> and colors to organize plants. These are learning groups, not proof that a sound changes how a plant grows. Your growing zone, sunlight, plant spacing, and seed packet help you make real planting choices.</p>
          <p>The registry contains <strong>2,188 crops</strong> across 7 Solfeggio frequency zones — from tomatoes and herbs to fruit trees and medicinal mushrooms. Every crop includes scientific names, growth habits, container sizing, root depth, hardiness zone data, and many have <strong>curated descriptions</strong> that appear when you hover over crop names.</p>
        </Section>

        <Section title="First Garden (Home Page)" emoji="🌱">
          <p>When you first open the app, you land on <strong>My First Garden</strong> — five short questions that help beginners pick their space, sunshine, plants, location and planting month.</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Step 1:</strong> Choose your space — Window, Porch, Garden Box, or Big Yard</li>
            <li><strong>Step 2:</strong> Choose how much sunshine it gets</li>
            <li><strong>Step 3:</strong> Pick what you want to grow, then press Next</li>
            <li><strong>Step 4:</strong> Tap your state to find your growing zone, or ask a grown-up to press <strong>Find my state</strong></li>
            <li><strong>Step 5:</strong> Tap the month you will plant</li>
          </ul>
          <p>Your garden shows <strong>only plants that fit that month</strong>. Plants outside the month are hidden. With a state, the months come from frost-date estimates for your growing zone. Without a state, they come from general seasons, which is a wider estimate. A plant with no listed planting season is not shown.</p>
          <p>This is an estimate. Check the seed packet and local weather with a grown-up. If no plants fit, tap <strong>Change month</strong> or <strong>Change what to grow</strong>.</p>
          <p>Want to skip ahead? Tap <strong>"More tools for grown-ups →"</strong> at the bottom to enter the <strong>Studio Intake</strong> wizard.</p>
        </Section>

        <Section title="From My First Garden to my garden places" emoji="🪴">
          <p>When My First Garden shows your plants, tap <strong>Plan where these go</strong>. Your plants, space, growing zone and planting month come with you. You do not answer the questions again.</p>
          <p>Your plants are sorted into <strong>garden places</strong>: one bed, a few beds, one pot or a few pots. Plants listed as good neighbors go together. Plants listed to keep apart get their own place. Each place tells you why.</p>
          <p>Tap a place button, like <strong>Bed 1</strong> or <strong>Pot 2</strong>, to see its picture. Bed size, Mark plant spots, My garden layout and Planted plants all work on the place you are looking at.</p>
          <p>Tap <strong>Sort my plants</strong> to move a plant, add a bed or pot, or tap <strong>Sort again for me</strong>. The plant list does not say how much sun each plant needs, so sorting does not use sunshine. Pot sizes come from the plant list; if a size is missing, ask a grown-up.</p>
          <p>Nothing changes your saved garden until you tap <strong>Save bed settings</strong>.</p>
        </Section>

        <Section title="Studio Intake (Advanced Wizard)" emoji="🎛️">
          <p>The <strong>Studio Intake</strong> is a 4-step questionnaire that guides experienced growers into the Crop Oracle with pre-selected settings:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Step 1:</strong> Choose your environment — Pots, Garden Box, Farm, High Tunnel, or Food Forest</li>
            <li><strong>Step 2:</strong> Select your sunlight level — Lots of Sun, Some Sun, or Mostly Shade</li>
            <li><strong>Step 3:</strong> Pick what you want to grow — select multiple crop categories (Root, Vine, Summer, Salad, Spice, Medicine, Shield). Each maps to a frequency zone</li>
            <li><strong>Step 4:</strong> Set your location (optional) — choose your state to auto-detect your hardiness zone</li>
          </ul>
          <p>When you tap <strong>"Make My Plan"</strong>, the Crop Oracle opens with your environment and frequency zones pre-selected, skipping straight to your recipe.</p>
          <p>You can also tap <strong>"Skip the questions →"</strong> to bypass the intake and enter the Crop Oracle with a blank slate.</p>
        </Section>

        <Section title="The Crop Oracle — Step by Step" emoji="🔮">
          <p>The Crop Oracle is a <strong>3-step wizard</strong> that builds a garden recipe for you.</p>
          <p><strong>Step 1: Pick Your Environment</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Pot</strong> — For small containers on a patio or balcony</li>
            <li><strong>Garden Box</strong> — A box filled with soil</li>
            <li><strong>Farm</strong> — Big fields with rows of crops (More garden choices)</li>
            <li><strong>Covered Garden</strong> — A large garden under a cover (More garden choices)</li>
            <li><strong>Food Forest</strong> — A multi-layer perennial ecosystem with fruit trees, berry bushes, and ground cover (More garden choices)</li>
          </ul>
          <p><strong>Step 2: Pick what you want to grow</strong></p>
          <p>Choose one or more plant groups, such as Root Crops or Salad Crops. The music names below are optional:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>🔴 <strong>C = 396Hz (Foundation)</strong> — Root vegetables, grounding</li>
            <li>🟠 <strong>D = 417Hz (Flow)</strong> — Water-loving vines</li>
            <li>🟡 <strong>E = 528Hz (Alchemy)</strong> — Sun-powered growth crops</li>
            <li>🟢 <strong>F = 639Hz (Heart)</strong> — Leafy greens, community</li>
            <li>🔵 <strong>G = 741Hz (Signal)</strong> — Expression crops, herbs</li>
            <li>🟣 <strong>A = 852Hz (Vision)</strong> — Medicinal plants</li>
            <li>💜 <strong>B = 963Hz (Source)</strong> — Garlic, protective crops</li>
          </ul>
          <p><strong>Step 3: Your Recipe</strong></p>
          <p>The app builds a "chord" — a team of plants that work together:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>🌟 <strong>The Star</strong> — Your main crop (the headliner)</li>
            <li>🌿 <strong>The Companion</strong> — Keeps pests away</li>
            <li>⚓ <strong>The Stabilizer</strong> — Feeds the soil</li>
            <li>🦋 <strong>The Signal</strong> — Attracts bees and butterflies</li>
          </ul>
          <p>Tap Keep this plant to keep it when you try other plants. Use <strong>Keep all my plants</strong> or <strong>Let plants change</strong> for the whole plan.</p>
        </Section>

        <Section title="Swapping Crops" emoji="🔄">
          <p>Click <strong>"Swap"</strong> next to any crop slot to replace it with another option from the same zone. You can also hit <strong>"Reset"</strong> to undo all your changes.</p>
        </Section>

        <Section title="Locking & Shuffling Crops" emoji="🔒">
          <p>Click the <strong>lock icon</strong> (🔒) next to any crop to <strong>pin it in place</strong>. When you hit <strong>SHUFFLE VOICING</strong>, only unlocked slots change — your locked favorites stay put!</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>LOCK ALL</strong> — Locks every slot (shuffle won't change anything)</li>
            <li><strong>UNLOCK ALL</strong> — Frees every slot for a full shuffle</li>
            <li>Lock 2 of 3 slots to experiment with just one position</li>
            <li>The shuffle counter shows how many slots are locked (e.g., "2 LOCKED")</li>
          </ul>
          <p>The shuffle algorithm maximizes diversity — it penalizes recently used plant families so you get fresh suggestions every time!</p>
        </Section>

        <Section title="Setting a Star Crop" emoji="⭐">
          <p>Don't like the auto-picked main crop? Click <strong>"Pick Star"</strong> to search and choose your own favorite. The rest of the recipe will rebuild around your Star.</p>
        </Section>

        <Section title="Saving Your Recipe" emoji="💾">
          <p>Click <strong>"Save my garden plan"</strong>, without needing an account, to store your recipe. You can load saved recipes later from the <strong>📋 Saved Recipes</strong> panel.</p>
        </Section>

        <Section title="Food Forest Mode" emoji="🌳">
          <p>The <strong>Food Forest</strong> environment creates recipes using a layered perennial ecosystem model:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>🌳 <strong>Canopy Tree</strong> — Fruit or nut trees forming the forest ceiling</li>
            <li>🫐 <strong>Understory</strong> — Berry bushes and small trees beneath the canopy</li>
            <li>🌱 <strong>N-Fixer</strong> — Nitrogen-fixing plants that feed the whole ecosystem</li>
            <li>🐝 <strong>Pollinator</strong> — Perennial flowers and herbs for beneficial insects</li>
            <li>🫚 <strong>Root Layer</strong> — Deep-rooted nutrient miners</li>
            <li>🍄 <strong>Fungal Net</strong> — Mycelial networks connecting trees underground</li>
            <li>🍇 <strong>Vine Layer</strong> — Climbing vines filling canopy gaps</li>
          </ul>
          <p>The system prioritizes perennial crops, fruit trees, and nitrogen-fixing understory plants automatically.</p>
        </Section>

        <Section title="Container Sizing" emoji="🪴">
          <p>All <strong>2,188 crops</strong> include <strong>root depth</strong> and <strong>minimum container size</strong> data:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Root Depth (inches)</strong> — How deep the roots go. Shallow herbs are 6-12", deep trees 36-72"+</li>
            <li><strong>Min Container (gallons)</strong> — The smallest pot that will work. Small herbs need 1-2 gal, trees need 15-25+ gal</li>
          </ul>
          <p>When you choose <strong>Pot</strong> environment, the app uses this data to filter out crops that won't fit!</p>
        </Section>

        <Section title="Growth Habit Badges" emoji="🏷️">
          <p>Every crop shows a <strong>growth habit badge</strong> — a small colored pill that tells you what kind of plant it is:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>🌳 <strong>Tree</strong> — Large perennial plants (fruit trees, nut trees)</li>
            <li>🫐 <strong>Shrub</strong> — Berry bushes and small woody plants</li>
            <li>🧗 <strong>Vine</strong> — Climbing plants (grapes, passionflower, kiwi)</li>
            <li>🌱 <strong>Herb</strong> — Most vegetables and herbs</li>
            <li>🥕 <strong>Root</strong> / 🥔 <strong>Tuber</strong> / 🧄 <strong>Bulb</strong> — Underground crops</li>
            <li>🍄 <strong>Fungus</strong> — Mushrooms and mycelial organisms</li>
            <li>💧 <strong>Aquatic</strong> — Water-loving plants (watercress, rice)</li>
            <li>🌺 <strong>Epiphyte</strong> — Air plants that grow on other plants</li>
          </ul>
          <p>These badges help you quickly identify what kind of space each crop needs!</p>
        </Section>

        <Section title="Crop Descriptions & Tooltips" emoji="💬">
          <p><strong>Hover over any crop name</strong> in the recipe to see a tooltip with a description. Crops with curated descriptions show evocative 1-2 sentence profiles. Others display a metadata summary (scientific name, category, growth habit, dominant mineral).</p>
        </Section>

        </div>
        <h2 className="section-title mt-6 mb-1 no-print">2 Get ready</h2>
        <p className="page-note mb-3 no-print">Do your jobs and gather what you need.</p>
        <div className="scene-topic-grid">
        <Section title="Practical garden tools" emoji="🧰">
          <p>Each garden step shows the tools that help with it. To see every tool, tap <strong>More tools</strong>. Tap a big tool button and follow its short steps.</p>
          <p>Every tool has the same four parts in the same order: <strong>What this is</strong>, <strong>What to do</strong>, <strong>Go and do it</strong> and <strong>For grown-ups</strong>. Amounts, recipes and shop links stay closed inside For grown-ups.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Get the soil ready</strong> — choose soil with a grown-up.</li>
            <li><strong>When to plant</strong> — find your plant, read its planting seasons or estimated months, and check the seed packet and weather with a grown-up. If you chose a planting month in My First Garden, it is named here and saved with your bed settings. ‘When it may be ready’ is an estimate.</li>
            <li><strong>Start my seeds</strong> — choose your bed size, check how many plants fit, and tick your seed shopping list. The same bed settings appear in Before planting.</li>
            <li><strong>Choose plant neighbors</strong> — tap Choose a plant, search by name, and read the neighbor notes together. Use Change plant or Remove plant to edit your practice list. It does not change your garden plan.</li>
            <li><strong>Plants that help with bugs</strong> — learn about helper plants. They cannot stop every pest.</li>
            <li><strong>Plant a tree with a grown-up</strong> — let an adult check the digging area and measure the hole.</li>
            <li><strong>Get supplies with a grown-up</strong> — make a shopping list together.</li>
          </ul>
          <p>Use <strong>Move up</strong> and <strong>Move down</strong> to order your practice plant spaces. A grown-up should check sunlight, water, and room to grow. Tap <strong>Back to my garden plan</strong> to close a tool. Soil amounts, mixtures, shopping links and tree measurements stay under <strong>For grown-ups — more details</strong>.</p>
          <p>Use <strong>Change this plant</strong> to pick another plant, or the lock button to <strong>Keep this plant</strong>. <strong>Try other plants</strong> changes plants you have not kept.</p>
          <p>In <strong>Before planting</strong>, choose <strong>My garden bed size</strong> and the plant types for this bed. Each type gets an equal strip; several plants can fit in each strip. Choose <strong>Seeds</strong> or <strong>Small plants / other starts</strong> for each type. The seed estimate counts one seed per planting spot, with no automatic extras. Check the packet’s spacing and seeds per packet with a grown-up before buying. Tap <strong>Save bed settings</strong> after making changes. Your latest saved bed size, spacing, and plant choices return after reload, with matching counts in Before planting and Start my seeds. This is separate from My saved garden plans.</p>
          <p><strong>Where my plants go</strong> shows your last saved bed from above, with rulers in feet and inches. Each dot is a plant center. Tap <strong>Mark plant spots</strong>, choose a plant strip, then choose a row and column. Measure from the bed’s left edge and top edge with a grown-up, and put a plant label where the measurements meet. Columns go across and rows go down from the top-left corner. Tap <strong>Mark this spot</strong> for each place you want a plant, or <strong>Mark every spot for this plant</strong>. Then tap <strong>My garden layout</strong> to see which plants go where: numbered circles on your bed and a list with every plant’s distance from the left and top edges. Tap <strong>Save bed settings</strong> to keep your marks. Tap <strong>Planted plants</strong> after saving your marks. Choose a spot, tick <strong>I planted this spot</strong>, add a photo or notes kept on this device or in your private account, then tap <strong>Save spot</strong>. Each spot is saved separately; closing a window keeps unfinished changes until you reload. Photos can be JPG, PNG, or WebP up to 5 MB. Moving a spot makes a new job and does not move old planting notes. Measurements round to the nearest ⅛ inch. Save bed settings again to update the picture after garden changes. Check packet directions, paths, and plant neighbors together; trees and fungi need a separate layout.</p>
          <p>Tap <strong>Bed size</strong> to open your measurements. Choose <strong>Feet</strong> or <strong>Inches</strong>; 4 × 4 feet is 48 × 48 inches. Use <strong>My own size</strong> for custom measurements. Switching units does not change the size of your bed or your planting counts.</p>
          <p>Choose your main plant to start a plan around it. Where do you live? asks a grown-up to help check your growing zone. Music words are optional under <strong>Music &amp; garden learning</strong>. A grown-up can print your plan below the plant list.</p>
          <p>Always ask a grown-up about digging, soil additives, medicinal plants and mushrooms. Never taste an unknown plant or mushroom.</p>
        </Section>

        <Section title="Weather Alerts" emoji="🌡️">
          <p><strong>Find my state</strong> fills in your state and growing zone. It asks for your location only when you press it. Ask a grown-up to help. If you say no, or it cannot find your state, pick your state from the list.</p>
          <p>Your exact location stays on your device. The app matches your state on the device. Only a rounded area, about a mile wide, goes to the weather service (Open-Meteo), and only that rounded area is kept when you tap <strong>Save bed settings</strong>.</p>
          <p>After you allow location, your garden plan shows the weather near your area and warns about frost or strong heat. Without it, the plan shows <strong>Use my location for local weather</strong> and no temperatures. Picking a different state by hand removes the weather area. Weather is an estimate. Check with a grown-up.</p>
        </Section>

        <Section title="Lunar Gate" emoji="🌙">
          <p>The app checks the <strong>moon phase</strong> and tells you what type of planting is best right now — leaves, fruits, roots, or harvest. Look for the moon icon on each crop card.</p>
        </Section>

        </div>
        <h2 className="section-title mt-6 mb-1 no-print">3 Plant</h2>
        <p className="page-note mb-3 no-print">Mark your spots, then plant them.</p>
        <div className="scene-topic-grid">
        <Section title="Mark, lay out and plant" emoji="📍">
          <p>Tap step <strong>3 Plant</strong> on your garden plan.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Mark plant spots</strong> — choose a plant, a row and a column. Read how far the spot is from the left and top edges, in feet and inches.</li>
            <li><strong>My garden layout</strong> — see every marked spot on your bed.</li>
            <li><strong>Planted plants</strong> — tick a spot after you plant it. Add a photo or a few words, then tap Save spot.</li>
          </ul>
          <p>Tap Save bed settings to keep your marks.</p>
        </Section>

        </div>
        <h2 className="section-title mt-6 mb-1 no-print">4 Care</h2>
        <p className="page-note mb-3 no-print">Look after what you planted.</p>
        <div className="scene-topic-grid">
        <Section title="This week’s jobs" emoji="💧">
          <p>Tap step <strong>4 Care</strong>, then <strong>This week’s jobs</strong>.</p>
          <p>You will see jobs for the spots you planted: check the soil, water gently, and see when a plant may be ready to pick. Ready times are estimates.</p>
          <p>The page uses your saved growing zone. If you have not chosen one, it asks you to choose one before giving zone-based timing.</p>
        </Section>

        <Section title="The Griot Oracle (AI Advisor)" emoji="🧙">
          <p>The <strong>Griot Oracle</strong> is an AI chat helper that floats in the corner. Ask it any question about your garden, soil, or crops. It knows all about the frequency zones and soil science!</p>
        </Section>

        </div>
        <h2 className="section-title mt-6 mb-1 no-print">More to explore</h2>
        <p className="page-note mb-3 no-print">Music, discoveries and extra tools.</p>
        <div className="scene-topic-grid">
        <Section title="More garden choices" emoji="🎹">
          <p>Tap <strong>More garden choices</strong> for a plan with up to seven plants:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>🥔 <strong>The Underground</strong> — Root veggies beneath the surface</li>
            <li>🍄 <strong>The Sentinel</strong> — Fungi building underground networks</li>
            <li>🌻 <strong>The Aerial</strong> — Tall plants providing shade above</li>
          </ul>
          <p>Tap <strong>Simple garden choices</strong> to return to a smaller three-plant plan.</p>
          <p>More garden choices also shows <strong>Farm</strong>, <strong>Covered Garden</strong>, and <strong>Food Forest</strong>. Ask a grown-up to help with these bigger spaces.</p>
        </Section>

        <Section title="Changing Keys" emoji="🎵">
          <p>On the recipe screen, you'll see colored buttons labeled <strong>C through B</strong>. Tap any button to switch to a different zone. The recipe rebuilds instantly!</p>
        </Section>

        <Section title="The Stage (Landing Page)" emoji="🎤">
          <p>The <strong>Stage</strong> is the album-style landing page with artwork, music credits, and two entry buttons:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>🎵 Plant Seeds</strong> — Play the album</li>
            <li><strong>Enter the Garden</strong> — Go to the Crop Oracle</li>
          </ul>
          <p>You can always get back to The Stage by tapping the <strong>golden emblem</strong> in the bottom-left corner of any page.</p>
        </Section>

        <Section title="Music" emoji="🎶">
          <p>Music never starts by itself. Open the <strong>Music</strong> page and press play if you want to hear a song. No music player floats over the garden pages.</p>
        </Section>

        <Section title="What I have explored" emoji="🌱">
          <p>The app counts the parts you have visited. Open <strong>My garden</strong> to read the count. Nothing pops up when the count changes.</p>
        </Section>

        <Section title="Sovereign Emblem & Progress Ring" emoji="🛡️">
          <p>The <strong>golden emblem</strong> in the bottom-left corner is your quick link back to The Stage. It also features a <strong>progress ring</strong> that fills as you discover more areas.</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>The ring fills from 0% to 100% as you explore</li>
            <li>When you reach <strong>100%</strong>, a celebration animation plays with golden particles and the tooltip changes to <strong>"✦ Fully Discovered"</strong></li>
            <li>Hover over the emblem to see a tooltip</li>
          </ul>
        </Section>

        <Section title="Crop Library & CSV Export" emoji="📊">
          <p>Visit the <strong>Crop Library</strong> (/crop-library) to see all <strong>2,188 crops</strong> organized by frequency zone in a high-density, printable table.</p>
          <p><strong>Filters:</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Search by name, family, mineral, or season</li>
            <li>Filter by frequency zone, category, or growth habit</li>
            <li>Filter by <strong>USDA Hardiness Zone</strong> — select your zone or state to see only crops that grow in your climate</li>
          </ul>
          <p><strong>CSV Export (27 columns):</strong> Download the full registry as a spreadsheet with all crop data including companions, descriptions, and hardiness zones.</p>
          <p><strong>Actions:</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Click <strong>"Export CSV"</strong> to download the full registry as a spreadsheet</li>
            <li>Click <strong>"Print / Export PDF"</strong> to save a printable reference</li>
            <li>Each crop displays its <strong>growth habit badge</strong> (🌳 Tree, 🌱 Herb, 🍄 Fungus, etc.)</li>
          </ul>
        </Section>

        <Section title="Quick Tips" emoji="💡">
          <ul className="list-disc pl-5 space-y-1">
            <li>Start with <strong>Raised Bed</strong> and <strong>Key of F (Heart/639Hz)</strong> if you're new — it's the friendliest zone!</li>
            <li>Try <strong>Food Forest</strong> mode if you want to plan a perennial garden with fruit trees!</li>
            <li>Use the <strong>search bar</strong> in swap mode to find specific crops fast</li>
            <li>Look for the <strong>growth habit badge</strong> to know if a crop is a tree, vine, herb, or fungus</li>
            <li>Check <strong>container size</strong> before picking crops for pots — not all crops fit in small containers!</li>
            <li>Companion badges (🤝) mean crops help each other — try to keep them!</li>
            <li>The 🌙 moon icon turns green when it's a good time to plant that crop</li>
            <li>Export your crop data as CSV from the <strong>Crop Library</strong> for offline planning</li>
          </ul>
        </Section>

        </div>
        <p className="text-center font-['Space_Mono'] text-xs mt-8" style={{ color: 'hsl(var(--muted-foreground))' }}>
          PharmBoi User Guide • v4.0 • Artwork by Alyssa Best • © {new Date().getFullYear()} — The Charles Legend
        </p>
      </main>
    </div>
  );
};

export default UserGuide;
