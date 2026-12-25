import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { navNodes, type NavNode } from '../data/navigation';
import { SocialLinks } from '../components/SocialLinks';
import { activeSocials, legal, STORY_VIDEO_URL } from '../data/site';
import { PageTransition } from '../components/PageTransition';
import { AuroraBackground } from '../components/AuroraBackground';
import { GlassMonogram } from '../components/GlassMonogram';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useScrollLock } from '../hooks/useScrollLock';
import { useTransition } from '../context/TransitionContext';
import { StoryModal } from '../components/StoryModal';
import { TransitionLink } from '../components/TransitionLink';

const ease = [0.22, 1, 0.36, 1] as const;
const rise = {
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
};

/** A headline line is one or two words set in roman or italic. */
type Line = { text: string; italic?: boolean }[];

const cover: Line[] = [[{ text: 'Different Ideas' }], [{ text: 'Brighter ' }, { text: 'Tomorrows.', italic: true }]];
/** A phone is too narrow for the pairs, so each word takes a line. */
const coverTall: Line[] = [
  [{ text: 'Different' }],
  [{ text: 'Ideas' }],
  [{ text: 'Brighter' }],
  [{ text: 'Tomorrows.', italic: true }],
];

/** What the cover says while a contents entry is being pointed at. */
const pageCovers: Record<string, Line[]> = {
  about: [[{ text: 'Who' }], [{ text: 'We Are', italic: true }]],
  services: [[{ text: 'What' }], [{ text: 'We Do', italic: true }]],
  work: [[{ text: 'Real' }], [{ text: 'Impact', italic: true }]],
  insights: [[{ text: 'Ideas' }], [{ text: '& Trends', italic: true }]],
  contact: [[{ text: "Let's" }], [{ text: 'Create', italic: true }]],
  'start-a-project': [[{ text: 'Turn Ideas' }], [{ text: 'Into Reality', italic: true }]],
};

function Headline({ lines, id }: { lines: Line[]; id: string }) {
  return (
    <AnimatePresence mode="popLayout" initial>
      <span key={id} data-cover={id} className="block w-full">
        {lines.map((line, i) => (
          // the padding keeps descenders inside the reveal
          <span key={i} className="-mb-[0.22em] block overflow-hidden pb-[0.22em] pr-[0.1em]">
            <motion.span
              className="block whitespace-pre"
              initial={{ y: '140%' }}
              animate={{ y: 0 }}
              exit={{ y: '-140%' }}
              transition={{ duration: id === 'cover' ? 1.2 : 0.7, delay: (id === 'cover' ? 0.25 : 0) + i * 0.08, ease }}
            >
              {line.map((word) => (
                <span
                  key={word.text}
                  data-word
                  className={
                    word.italic
                      ? 'inline-block bg-gradient-to-r from-purple to-royal bg-clip-text italic text-transparent'
                      : 'inline-block'
                  }
                >
                  {word.text}
                </span>
              ))}
            </motion.span>
          </span>
        ))}
      </span>
    </AnimatePresence>
  );
}

export function Home() {
  const [active, setActive] = useState<NavNode | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const headline = useRef<HTMLHeadingElement>(null);
  const isCompact = useMediaQuery('(max-width: 1023px)');
  const navigate = useNavigate();
  const { runTransition } = useTransition();

  // The film opens in place once STORY_VIDEO_URL is set. Until then the button
  // carries people to the page that actually tells the story rather than
  // swallowing the click.
  const playStory = () => {
    if (STORY_VIDEO_URL) {
      setStoryOpen(true);
      return;
    }
    runTransition(window.innerWidth / 2, window.innerHeight / 2, () => navigate('/about'));
  };

  // the cover fits the viewport exactly, so nothing below it is worth scrolling to
  useScrollLock(isCompact);

  // on a phone a tap goes straight to the page, so the cover never needs to change
  const shown = isCompact ? null : active;
  const id = shown?.id ?? (isCompact ? 'cover-tall' : 'cover');
  const lines = shown ? pageCovers[shown.id] : isCompact ? coverTall : cover;

  return (
    <PageTransition>
      <div className="relative h-dvh w-full overflow-hidden bg-offwhite">
        <AuroraBackground />

        <div className="safe-b relative flex h-full flex-col px-6 pb-4 pt-6 lg:px-12 lg:pb-6 lg:pt-8 xl:px-16">
          <motion.header
            {...rise}
            transition={{ duration: 1, delay: 0.5, ease }}
            className="flex items-center justify-between font-sans text-[10px] uppercase tracking-[0.24em] text-muted lg:text-[11px]"
          >
            {/* the monogram on the cover is the logo; this is its name */}
            <span className="font-display text-[19px] font-medium normal-case tracking-[0.02em] text-navy lg:text-[24px]">
              Art Engine My
            </span>
            <span className="hidden lg:block">Creativity. Technology. Digitalization</span>
            <span className="flex items-center gap-2">
              <MapPin size={13} className="text-purple" />
              Kuala Lumpur
            </span>
          </motion.header>

          <div className="flex min-h-0 flex-1 items-center">
            <h1
              ref={headline}
              aria-label="Different Ideas. Brighter Tomorrows."
              className="relative flex h-[3.5em] w-full items-center font-display text-[min(20.5vw,10.6dvh)] font-light leading-[0.88] text-navy lg:h-[1.9em] lg:text-[min(11.3vw,23dvh)] lg:leading-[0.92]"
            >
              <Headline key={isCompact ? 'tall' : 'wide'} id={id} lines={lines} />
            </h1>
          </div>

          <motion.div
            {...rise}
            transition={{ duration: 1.1, delay: 0.9, ease }}
            className="flex items-center justify-between gap-6 pb-6 [@media(max-height:700px)]:pb-4 lg:pb-9"
          >
            <p className="max-w-[17rem] font-serif text-[15px] leading-[1.5] text-navy/75 lg:max-w-[25rem] lg:text-[18px]">
              We blend creativity, technology and strategy to build digital experiences that drive
              real impact.
            </p>
            <button
              data-cursor="PLAY"
              onClick={playStory}
              aria-label={STORY_VIDEO_URL ? 'Watch our story' : 'Read our story'}
              className="group flex shrink-0 items-center gap-4 font-sans text-[11px] uppercase tracking-[0.2em] text-navy"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple to-royal text-white transition-transform duration-500 group-hover:scale-110">
                <Play size={13} fill="currentColor" />
              </span>
              <span className="hidden sm:inline">Watch our story</span>
            </button>
          </motion.div>

          <motion.nav
            {...rise}
            transition={{ duration: 1.1, delay: 1.05, ease }}
            aria-label="Main"
            onMouseLeave={() => setActive(null)}
            className="grid grid-cols-2 gap-x-6 lg:grid-cols-6 lg:gap-x-7"
          >
            {navNodes.map((node) => {
              const on = shown?.id === node.id;
              return (
                <TransitionLink
                  key={node.id}
                  to={node.path}
                  data-cursor="OPEN"
                  onMouseEnter={() => setActive(node)}
                  onFocus={() => setActive(node)}
                  onBlur={() => setActive(null)}
                  className="group relative flex items-baseline gap-3 border-t border-navy/20 py-3 [@media(max-height:700px)]:py-2 lg:block lg:py-4"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -top-px h-[2px] origin-left bg-gradient-to-r from-purple to-royal transition-transform duration-700 ease-out ${
                      on ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                  <span className="font-sans text-[12px] tabular-nums text-muted">{node.index}</span>
                  <span
                    className={`block font-display text-[21px] leading-tight transition-colors duration-500 lg:mt-2 lg:text-[clamp(20px,1.75vw,28px)] ${
                      on ? 'text-purple' : 'text-navy'
                    }`}
                  >
                    {isCompact ? node.shortLabel : node.label}
                  </span>
                </TransitionLink>
              );
            })}
          </motion.nav>

          <motion.footer
            {...rise}
            transition={{ duration: 1, delay: 1.2, ease }}
            className="flex items-center justify-between border-t border-navy/20 pt-3 font-sans text-[12px] text-muted lg:pt-4"
          >
            <span>
              © {new Date().getFullYear()} {legal.entity}
            </span>
            <span className="flex items-center gap-5">
              {activeSocials.length > 0 && <SocialLinks className="gap-4 text-navy" />}
              <TransitionLink to="/privacy" data-cursor="OPEN" className="rounded-sm transition-colors hover:text-purple">
                Privacy
              </TransitionLink>
            </span>
          </motion.footer>
        </div>

        <GlassMonogram
          headline={headline}
          wording={id}
          rest={shown ? (navNodes.indexOf(shown) + 0.5) / navNodes.length : null}
        />
      </div>
      {STORY_VIDEO_URL && <StoryModal open={storyOpen} onClose={() => setStoryOpen(false)} />}
    </PageTransition>
  );
}
