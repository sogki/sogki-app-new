import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Github } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { getString } from '../lib/siteContent';
import {
  fadeUp,
  fadeUpFollow,
  fadeUpHero,
  fadeUpMicro,
  staggerContainer,
} from '../lib/motionPresets';
import { getMotionAwareScrollBehavior } from '../utils/motion';
import { BayerWash } from './poster/BayerWash';
import { SignalField } from './poster/SignalField';
import { WarpBrandTitle } from './WarpBrandTitle';
import { PinterestIcon } from './socialIcons';

export const Hero: React.FC = () => {
  const { siteContent } = useSiteData();
  const sectionRef = useRef<HTMLElement>(null);
  const title = getString(siteContent, 'hero.title', 'Sogki');

  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({
      behavior: getMotionAwareScrollBehavior(),
      block: 'start',
    });
  };

  return (
    <section ref={sectionRef} className="relative min-h-[100svh] overflow-hidden bg-void">
      <div className="pointer-events-none absolute inset-0">
        <SignalField trackRef={sectionRef} resolution={132} opacity={0.5} />
        <div className="absolute -bottom-10 -left-10 h-[40vmin] w-[40vmin] scale-[-1] opacity-40 sm:h-[34vmin] sm:w-[34vmin]">
          <BayerWash variant="corner" resolution={90} opacity={0.55} animate={false} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-void via-void/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/60" />
      </div>

      <motion.p
        className="pointer-events-none absolute left-5 top-28 z-20 font-micro text-mist sm:left-8"
        initial="hidden"
        animate="show"
        variants={fadeUpMicro}
      >
        SOGKI / 001
      </motion.p>

      {/* One composition: brand + copy + CTAs, centered as a unit */}
      <div className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-5 pb-16 pt-28 sm:px-8">
        <motion.div
          className="flex w-full max-w-[1400px] flex-col items-center"
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          <motion.h1
            className="font-display overflow-visible text-center text-[clamp(5.5rem,20vw,11rem)] leading-none tracking-[-0.05em] text-ink"
            aria-label={title}
            variants={fadeUpHero}
          >
            <WarpBrandTitle text={title} />
          </motion.h1>

          <motion.div
            className="mt-8 flex w-full max-w-xl flex-col items-center text-center sm:mt-10"
            variants={fadeUp}
          >
            <p className="font-jp text-base tracking-[0.18em] text-mist sm:text-lg">
              {getString(siteContent, 'hero.subtitle_jp', 'ソフトウェアエンジニア・デザイナー')}
            </p>

            <p className="mt-3 text-base leading-snug text-white/80 sm:text-lg">
              {getString(
                siteContent,
                'hero.subtitle',
                "Engineer and designer. Collectors, gamers, weird little communities. That's my lane."
              )}
            </p>
          </motion.div>

          <motion.div
            variants={fadeUpFollow}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <button type="button" onClick={scrollToProjects} className="btn-solid">
              {getString(siteContent, 'hero.cta_projects', 'View Projects')}
            </button>
            <Link to="/graphic-design" className="btn-ghost">
              {getString(siteContent, 'hero.cta_design', 'Graphic design')}
            </Link>
            <a
              href="https://github.com/sogki"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost inline-flex items-center gap-2"
            >
              <Github size={16} strokeWidth={2.25} />
              GitHub
            </a>
            <a
              href="https://uk.pinterest.com/sogkii/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost inline-flex items-center gap-2"
            >
              <PinterestIcon size={16} />
              Pinterest
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
