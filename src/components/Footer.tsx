import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { projectHref } from '../lib/siteData';
import { BayerWash } from './poster/BayerWash';
import { socialIcon } from './socialIcons';
import { WarpBrandTitle } from './WarpBrandTitle';

const WORK_BLURBS: Record<string, string> = {
  'Binderly TCG': 'Pokémon collection platform. Closed beta.',
  '50andBad': 'Live community product',
  ARCPedia: 'Arc Raiders companion',
};

const btnSize = 'inline-flex h-11 items-center justify-center gap-2 px-4 text-sm';

export const Footer: React.FC = () => {
  const { socialLinks, footerConfig, projects, isLoading } = useSiteData();

  const preferredWork = [
    { name: 'Binderly TCG', slugHints: ['binderly-tcg'], titleHints: ['binderly tcg', 'binderly'] },
    { name: '50andBad', slugHints: ['50andbad-platform'], titleHints: ['50andbad'] },
    { name: 'ARCPedia', slugHints: ['arcpedia', 'arc-raiders-companion'], titleHints: ['arcpedia', 'arcraiders'] },
  ];

  const workLinks = preferredWork.map((item) => {
    const match = projects.find((p) => {
      const titleKey = p.title.toLowerCase();
      const slug = p.slug ?? '';
      return (
        item.slugHints.includes(slug) ||
        item.titleHints.some((hint) => titleKey === hint || titleKey.startsWith(hint))
      );
    });
    const href = match ? projectHref(match) : null;
    return {
      name: item.name,
      blurb: WORK_BLURBS[item.name] ?? match?.tagline ?? match?.description ?? '',
      href: href ?? (match?.demo || '#'),
      internal: Boolean(href),
    };
  });

  const rawTagline = footerConfig?.tagline?.trim() || '';
  // Skip the old brochure line if it's still in CMS
  const tagline =
    !rawTagline || /full-stack product engineering/i.test(rawTagline)
      ? 'Engineer and designer. Collectors, gamers, weird little communities.'
      : rawTagline;
  const year = new Date().getFullYear();

  const destinations = [
    { name: 'About', href: '/about', note: 'Journey & stack', internal: true },
    { name: 'Projects', href: '/projects', note: 'Full archive', internal: true },
    { name: 'Graphic design', href: '/graphic-design', note: 'Visual work', internal: true },
    { name: 'Contact', href: '/#contact', note: 'Send a message', internal: false },
  ];

  if (isLoading) {
    return (
      <footer className="relative z-20 overflow-hidden bg-void">
        <div className="mx-auto max-w-[1400px] px-6 py-12">
          <div className="h-3 w-3 bg-pulse" />
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative z-20 -mt-8 overflow-hidden bg-void pt-8">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] min-h-[200px]">
        <BayerWash variant="footer" resolution={150} opacity={0.88} />
        <div className="absolute inset-0 bg-gradient-to-t from-void/20 via-void/55 to-void" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 90% at 50% 100%, rgba(7,6,12,0.82) 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 pb-12 pt-6 sm:px-8 sm:pb-14">
        <div className="grid items-start gap-12 md:grid-cols-12 md:gap-8 lg:gap-12">
          <div className="flex flex-col md:col-span-5">
            <h2 className="font-display text-4xl leading-none tracking-tight text-ink sm:text-5xl">
              Sogki
            </h2>
            <p className="mt-3 max-w-[16rem] text-sm leading-snug text-white/65 sm:text-base">
              {tagline}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn-ghost ${btnSize} capitalize`}
                  aria-label={social.platform}
                >
                  {socialIcon(social.platform, 18)}
                  <span>{social.platform}</span>
                </a>
              ))}
              <a href="/#contact" className={`btn-solid ${btnSize}`}>
                Get in touch
              </a>
            </div>
          </div>

          <div className="flex flex-col md:col-span-4">
            <p className="font-micro mb-5 text-mist">Selected work</p>
            <ul className="flex flex-1 flex-col gap-5">
              {workLinks.map((item) => {
                const body = (
                  <>
                    <span className="inline-flex items-center gap-2 text-base text-ink group-hover:text-mist">
                      {item.name}
                      <ArrowUpRight
                        size={16}
                        strokeWidth={2.25}
                        className="text-mist/60 group-hover:text-mist"
                      />
                    </span>
                    {item.blurb ? (
                      <span className="mt-1 block text-sm text-white/65">{item.blurb}</span>
                    ) : null}
                  </>
                );
                return (
                  <li key={item.name}>
                    {item.internal && item.href !== '#' ? (
                      <Link to={item.href} className="group block">
                        {body}
                      </Link>
                    ) : item.href !== '#' ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block"
                      >
                        {body}
                      </a>
                    ) : (
                      <div>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="pt-8">
              <Link to="/projects" className={`btn-ghost ${btnSize}`}>
                All projects
              </Link>
            </div>
          </div>

          <div className="flex flex-col md:col-span-3">
            <p className="font-micro mb-5 text-mist">Navigate</p>
            <ul className="flex flex-col gap-5">
              {destinations.map((link) => (
                <li key={link.name}>
                  {link.internal ? (
                    <Link to={link.href} className="group block">
                      <span className="text-base text-ink group-hover:text-mist">{link.name}</span>
                      <span className="mt-1 block text-sm text-white/60">{link.note}</span>
                    </Link>
                  ) : (
                    <a href={link.href} className="group block">
                      <span className="text-base text-ink group-hover:text-mist">{link.name}</span>
                      <span className="mt-1 block text-sm text-white/60">{link.note}</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-14 font-display text-2xl leading-none tracking-tight text-ink sm:text-3xl">
          <span className="text-mist">©</span> {year}{' '}
          <span className="inline-block text-pulse">
            <WarpBrandTitle text="Sogki" />
          </span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
