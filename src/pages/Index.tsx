import { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import ContinueGardenButton from '@/components/crop-oracle/ContinueGardenButton';
import PageHeader from '@/components/layout/PageHeader';
import TaskDialog from '@/components/layout/TaskDialog';
import PageLoading from '@/components/layout/PageLoading';
import { useSceneTask } from '@/components/layout/useSceneTask';
import { Picture } from '@/components/layout/gardenPictures';
import albumArt from '@/assets/pharmboi-artwork.png';

const AutomajicSoundSystem = lazy(() => import('@/components/audio/AutomajicSoundSystem'));
const ShopSection = lazy(() => import('@/components/ShopSection'));
const CREDITS = [
  { role: 'Artist', name: 'Vici Royàl' },
  { role: 'Produced by', name: 'Vici Royàl & Èks' },
  { role: 'Mixed by', name: 'Èks at Atlanta Sound Factory' },
  { role: 'Mastered by', name: 'Kristofer Sampson at Sampson Sound Studios' },
  { role: 'Album Artwork', name: 'Alyssa Best' },
  { role: 'Featuring', name: 'Sistah Moon, Yamau, Briar Blakley, Sarafina Ethereal, James Cambridge IV, Shellie Sweets, Nichollé McKoy, Victoria, Dara Carter, Benjamin J. Davidow, Yohance' },
];

export default function Index() {
  const navigate = useNavigate();
  const [task, setTask] = useSceneTask(['music', 'event', 'credits']);
  return <main className="has-mobile-logos min-h-screen bg-background text-foreground">
    <PageHeader title="Music & the garden" onBack={() => navigate(-1)} />
    <section className="music-home">
      <p className="text-sm font-semibold tracking-widest uppercase text-primary">Music for the garden</p>
      <button onClick={() => setTask('music')} aria-label="Open PHARMBOI music" className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
        <img src={albumArt} alt="PHARMBOI album artwork" className="music-art" />
      </button>
      <div>
        <h1 className="text-4xl sm:text-5xl">PHARMBOI</h1>
        <p className="text-muted-foreground mt-1">by Vici Royàl</p>
      </div>
      <p className="text-base text-muted-foreground max-w-sm">Listen, explore and return to your garden when you’re ready.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button className="scene-button gap-2" onClick={() => setTask('music')}><Picture name="music" />Open music</button>
        <button className="scene-button" onClick={() => setTask('event')}>Event & shop</button>
        <button className="scene-button" onClick={() => setTask('credits')}>Credits</button>
      </div>
      <ContinueGardenButton className="w-full max-w-sm mt-2" />
    </section>
    <TaskDialog open={!!task} first={task === 'music' ? 'Choose one song.' : 'Read this page.'} then={task === 'music' ? 'Press play if you want to hear it.' : 'Press Close when you are done.'} firstPicture={task === 'music' ? 'music' : 'help'} whatNext="Press Close. Music keeps playing only if you pressed play." title={{ music: 'Music', event: 'Event & shop', credits: 'Production credits' }[task || ''] || 'Music'} onClose={() => setTask(null)}>
      <Suspense fallback={<PageLoading compact />}>
        {task === 'music' && <section data-section="sound-system"><AutomajicSoundSystem embedded /></section>}
        {task === 'event' && <ShopSection />}
      </Suspense>
      {task === 'credits' && <section>
        <h2 className="section-title mb-4">Production Credits</h2>
        <dl className="divide-y divide-border">
          {CREDITS.map(credit => <div key={credit.role} className="py-3"><dt className="text-sm font-semibold text-muted-foreground">{credit.role}</dt><dd className="text-base mt-1">{credit.name}</dd></div>)}
        </dl>
        <p className="text-sm text-muted-foreground mt-5">© 2025 PHARMBOI · ALL RIGHTS RESERVED</p>
        <p className="text-sm text-muted-foreground mt-2">“From the roots below, through the gems within, to the stars above.”</p>
      </section>}
    </TaskDialog>
  </main>;
}
