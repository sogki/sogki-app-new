import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSiteData } from '../context/SiteDataContext';
import { getString } from '../lib/siteContent';
import { getActivePortfolioProjects, sortWorkProjects } from '../lib/siteData';
import { fadeUp, sectionViewport } from '../lib/motionPresets';
import MainProjectSpotlight from './MainProjectSpotlight';
import WorkGrid from './WorkGrid';
import { LoadingBlock } from './poster/LoadingBlock';
import { BayerWash } from './poster/BayerWash';

export const Projects: React.FC = () => {
  const { projects: rawProjects, isLoading, siteContent } = useSiteData();

  const visible = getActivePortfolioProjects(rawProjects);
  const mainProject =
    visible.find((project) => project.tier === 'main') ??
    rawProjects.find((project) => project.tier === 'main');
  const otherProjects = sortWorkProjects(
    visible.filter((project) => project.id !== mainProject?.id && project.tier !== 'main')
  );
  const jp = getString(siteContent, 'projects.section_title_jp', '制作物');

  if (isLoading) {
    return <LoadingBlock label="Loading projects..." />;
  }

  if (rawProjects.length === 0) return null;

  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden opacity-60">
        <BayerWash variant="horizon" resolution={220} opacity={0.85} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-void/40 to-void" />
      </div>

      <div className="relative mx-auto max-w-[1400px]">
        <motion.div
          className="flex flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between"
          initial="hidden"
          whileInView="show"
          viewport={sectionViewport}
          variants={fadeUp}
        >
          <div>
            <p className="font-jp text-base text-mist">{jp}</p>
            <p className="font-micro mt-2 text-mist/50">04 / WORK</p>
            <h2 className="font-display mt-3 text-5xl text-ink sm:text-6xl md:text-7xl">
              {getString(siteContent, 'projects.section_title', 'Work')}
            </h2>
            <p className="mt-4 max-w-xl text-sm text-white/55">
              {getString(
                siteContent,
                'projects.section_description',
                'Products, platforms, and client work — built end to end.'
              )}
            </p>
          </div>
          <Link to="/projects" className="btn-ghost self-start text-sm lg:self-auto">
            Full archive
          </Link>
        </motion.div>

        <div className="mt-12">
          {mainProject && <MainProjectSpotlight project={mainProject} />}
          <div className="px-5 sm:px-8">
            <WorkGrid projects={otherProjects} />
          </div>
        </div>
      </div>
    </section>
  );
};
