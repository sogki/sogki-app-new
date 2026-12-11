import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PokemonCollection } from '../components/PokemonCollection';
import { BayerWash } from '../components/poster/BayerWash';
import { useSiteData } from '../context/SiteDataContext';
import { getString } from '../lib/siteContent';

export function PokemonCollectionPage() {
  const { siteContent } = useSiteData();
  const title = getString(siteContent, 'collection.section_title', 'Cards & binders');
  const titleJp = getString(siteContent, 'collection.section_title_jp', 'コレクション');
  const description = getString(siteContent, 'collection.section_description', '').trim();

  return (
    <section className="relative z-20 min-h-screen overflow-hidden bg-void px-5 pb-16 pt-24 sm:px-8">
      <div className="pointer-events-none absolute -right-10 top-16 h-[42vmin] w-[42vmin] opacity-55">
        <BayerWash variant="corner" resolution={100} opacity={0.8} />
      </div>
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-[36vmin] w-[36vmin] scale-[-1] opacity-40">
        <BayerWash variant="corner" resolution={90} opacity={0.75} />
      </div>

      <div className="relative mx-auto max-w-[1100px]">
        <Link to="/" className="btn-ghost mb-10 inline-flex items-center gap-2">
          <ArrowLeft size={16} strokeWidth={2.25} />
          Back home
        </Link>

        <header className="mx-auto mb-14 max-w-3xl text-center">
          <p className="font-micro text-mist/80">01 / COLLECTION</p>
          <div className="relative mx-auto mt-5 inline-block">
            <span className="font-jp-stamp pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-base tracking-[0.18em] text-[#5b21b6] sm:text-lg">
              {titleJp}
            </span>
            <h1 className="font-display relative text-4xl leading-[0.9] text-ink sm:text-5xl md:text-6xl">
              {title}
            </h1>
          </div>
          {description ? (
            <p className="mx-auto mt-5 max-w-xl text-base text-white/65">{description}</p>
          ) : null}
        </header>

        <PokemonCollection />
      </div>
    </section>
  );
}
