import React, { useMemo } from 'react';
import { useSiteData } from '../../context/SiteDataContext';
import { getActivePortfolioProjects } from '../../lib/siteData';

export const ProjectTitleMarquee: React.FC = () => {
  const { projects, isLoading } = useSiteData();
  const titles = useMemo(
    () => getActivePortfolioProjects(projects).map((p) => p.title),
    [projects]
  );

  if (isLoading || titles.length === 0) return null;

  const loop = [...titles, ...titles, ...titles];

  return (
    <div
      className="relative overflow-hidden border-y border-white/[0.08] py-4"
      aria-hidden
    >
      <div className="animate-marquee flex gap-10 whitespace-nowrap px-4">
        {loop.map((title, index) => (
          <span
            key={`${title}-${index}`}
            className="font-display text-2xl tracking-tight text-white/35 sm:text-3xl"
          >
            {title}
            <span className="mx-5 text-ink/60">·</span>
          </span>
        ))}
      </div>
    </div>
  );
};
