import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Github } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { getString } from '../lib/siteContent';
import { fadeUp, staggerContainer } from '../lib/motionPresets';
import { getMotionAwareScrollBehavior } from '../utils/motion';
import { BayerWash } from './poster/BayerWash';
import { PinterestIcon } from './socialIcons';

export const Hero: React.FC = () => {
  const { siteContent } = useSiteData();

  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({
      behavior: getMotionAwareScrollBehavior(),
      block: 'start',
    });
  };

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-void">
      {/* Corner dither only — not a full-field wash */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-8 -top-8 h-[52vmin] w-[52vmin] opacity-70 sm:h-[44vmin] sm:w-[44vmin]">
          <BayerWash variant="corner" resolution={110} opacity={0.85} />
        </div>
        <div className="absolute -bottom-10 -left-10 h-[48vmin] w-[48vmin] scale-[-1] opacity-55 sm:h-[40vmin] sm:w-[40vmin]">
          <BayerWash variant="corner" resolution={100} opacity={0.7} animate={false} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-void via-void/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/50" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-5 pb-16 pt-28 sm:px-8 sm:pb-20 lg:justify-center lg:pb-24 lg:pt-28">
        <motion.div
          className="max-w-4xl"
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          <motion.p variants={fadeUp} className="font-micro text-mist">
            SOGKI / 001
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="font-display mt-4 text-[clamp(5rem,22vw,12rem)] leading-[0.82] tracking-[-0.05em] text-ink"
          >
            {getString(siteContent, 'hero.title', 'Sogki')}
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="font-jp mt-5 max-w-lg text-base tracking-[0.18em] text-mist sm:text-lg"
          >
            {getString(siteContent, 'hero.subtitle_jp', 'ソフトウェアエンジニア・デザイナー')}
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-lg leading-snug text-white/85 sm:text-xl"
          >
            {getString(
              siteContent,
              'hero.subtitle',
              'Software engineer & designer. I build products for collectors, gamers, and communities.'
            )}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-center gap-3">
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
