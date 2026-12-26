import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { Logo } from '../components/Logo';
import { NightCity } from '../components/NightCity';
import { PageTransition } from '../components/PageTransition';
import { SocialLinks } from '../components/SocialLinks';
import { StoryModal } from '../components/StoryModal';
import { TransitionLink } from '../components/TransitionLink';
import { useTransition } from '../context/TransitionContext';
import { navNodes } from '../data/navigation';
import { STORY_VIDEO_URL } from '../data/site';
import { useScrollLock } from '../hooks/useScrollLock';
import './home.css';

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export function Home() {
  const [storyOpen, setStoryOpen] = useState(false);
  const navigate = useNavigate();
  const { runTransition } = useTransition();

  // Without a film, the button leads to the page that tells the story.
  const playStory = () => {
    if (STORY_VIDEO_URL) setStoryOpen(true);
    else runTransition(window.innerWidth / 2, window.innerHeight / 2, () => navigate('/about'));
  };

  // the page fits the screen exactly, so nothing below it is worth scrolling to
  useScrollLock(true);

  // the browser's own bars follow the night, and go back with the next page
  useEffect(() => {
    const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!bar) return;
    bar.content = '#08051e';
    return () => {
      bar.content = '#F8F8FA';
    };
  }, []);

  return (
    <PageTransition>
      <main className="night" data-night>
        <NightCity still={storyOpen} />
        <div className="night-haze" aria-hidden="true" />

        <motion.div {...rise(0)} className="night-logo">
          <Logo className="w-full brightness-0 invert" />
        </motion.div>

        <div className="night-words">
          <motion.h1 {...rise(0.1)}>
            Different <br className="night-break" />
            Ideas <br />
            Brighter <br className="night-break" />
            <span>Tomorrows.</span>
          </motion.h1>
          <motion.p {...rise(0.25)}>
            We blend creativity, technology and strategy to build digital experiences that drive real
            impact.
          </motion.p>
        </div>

        <motion.button
          {...rise(0.35)}
          type="button"
          className="night-story group"
          data-cursor="PLAY"
          onClick={playStory}
          aria-label={STORY_VIDEO_URL ? 'Watch our story' : 'Read our story'}
        >
          <span className="transition-transform duration-500 group-hover:scale-110">
            <Play size={12} fill="currentColor" />
          </span>
          Watch Our Story
        </motion.button>

        <motion.nav {...rise(0.45)} className="night-menu" aria-label="Main">
          {navNodes.map((node) => (
            <TransitionLink key={node.id} to={node.path} data-cursor="OPEN">
              {node.label}
            </TransitionLink>
          ))}
        </motion.nav>

        <motion.div {...rise(0.6)} className="night-foot">
          <span>
            <MapPin size={12} aria-hidden="true" />
            Kuala Lumpur
          </span>
          <span>
            <SocialLinks className="gap-4" />
            <TransitionLink to="/privacy" data-cursor="OPEN">
              Privacy
            </TransitionLink>
          </span>
        </motion.div>
      </main>
      {STORY_VIDEO_URL && <StoryModal open={storyOpen} onClose={() => setStoryOpen(false)} />}
    </PageTransition>
  );
}
