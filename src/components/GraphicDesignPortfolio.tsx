import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Palette, X } from 'lucide-react';
import {
  getMediaType,
  GRAPHIC_DESIGN_RESTORE_KEY,
  GRAPHIC_DESIGN_SCROLL_KEY,
  GRAPHIC_DESIGN_OPEN_KEY,
  toSogkiImageProxyUrl,
} from '../utils/imageLinks';
import { MediaLightbox } from './MediaLightbox';
import {
  fetchGraphicsDesignPortfolio,
  type ClientCollection,
  type GraphicAsset,
} from '../lib/graphicsDesignPortfolio';
import { BayerWash } from './poster/BayerWash';
import { LoadingBlock } from './poster/LoadingBlock';

const AssetCard = ({ asset, cardKey }: { asset: GraphicAsset; cardKey: string }) => {
  const mediaLinks = asset.media_urls ?? [];
  const proxyLinks = mediaLinks.map((link) =>
    getMediaType(link) === 'image' ? toSogkiImageProxyUrl(link) : link
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [proxyFailures, setProxyFailures] = useState<Record<number, boolean>>({});
  const [viewerOpen, setViewerOpen] = useState(false);
  const hasMedia = mediaLinks.length > 0;
  const canSlide = mediaLinks.length > 1;
  const activeMediaType = hasMedia ? getMediaType(mediaLinks[activeImageIndex]) : 'image';
  const useDirectUrl = Boolean(proxyFailures[activeImageIndex]);
  const activeDisplayUrl = useDirectUrl ? mediaLinks[activeImageIndex] : proxyLinks[activeImageIndex];

  const openViewer = () => setViewerOpen(true);

  return (
    <article key={cardKey} className="overflow-hidden border border-mist/30 bg-void">
      {hasMedia ? (
        <div className="relative flex items-center justify-center bg-[#090812] p-3">
          {activeMediaType === 'video' ? (
            <video
              src={activeDisplayUrl}
              className="max-h-[520px] w-full object-contain"
              muted
              controls
              playsInline
              preload="metadata"
            />
          ) : (
            <img
              src={activeDisplayUrl}
              alt={asset.title}
              className="max-h-[520px] w-full object-contain"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => {
                if (!proxyFailures[activeImageIndex]) {
                  setProxyFailures((prev) => ({ ...prev, [activeImageIndex]: true }));
                }
              }}
            />
          )}

          {canSlide && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveImageIndex((prev) => (prev === 0 ? mediaLinks.length - 1 : prev - 1))
                }
                aria-label="Previous image"
                className="absolute left-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-mist/40 bg-void text-ink hover:border-mist"
              >
                <ChevronLeft size={18} strokeWidth={2.25} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveImageIndex((prev) => (prev === mediaLinks.length - 1 ? 0 : prev + 1))
                }
                aria-label="Next image"
                className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-mist/40 bg-void text-ink hover:border-mist"
              >
                <ChevronRight size={18} strokeWidth={2.25} />
              </button>
              <div className="absolute bottom-2 right-2 border border-mist/30 bg-void px-2 py-1 font-mono text-[10px] text-mist">
                {activeImageIndex + 1}/{mediaLinks.length}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className={`h-24 sm:h-28 ${asset.thumbnail_class_name ?? 'bg-[#120f1c]'}`} />
      )}

      <div className="border-t border-mist/20 bg-void p-4 sm:p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="font-display text-xl text-ink">{asset.title}</h3>
          <span className="chip shrink-0">{asset.category}</span>
        </div>
        <p className="text-sm leading-relaxed text-white/70">{asset.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {asset.tools.map((tool) => (
            <span key={`${cardKey}-${tool}`} className="chip">
              {tool}
            </span>
          ))}
        </div>
        {hasMedia && (
          <button type="button" onClick={openViewer} className="btn-ghost mt-4 h-11 px-4 text-sm">
            Open current media
            <ExternalLink size={16} strokeWidth={2.25} />
          </button>
        )}
      </div>
      {viewerOpen && hasMedia && (
        <MediaLightbox
          links={mediaLinks}
          startIndex={activeImageIndex}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </article>
  );
};

export const GraphicDesignPortfolio: React.FC = () => {
  const [collections, setCollections] = useState<ClientCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    if (sessionStorage.getItem(GRAPHIC_DESIGN_RESTORE_KEY) !== '1') return null;
    return sessionStorage.getItem(GRAPHIC_DESIGN_OPEN_KEY);
  });
  const [cols, setCols] = useState(() => {
    if (typeof window === 'undefined') return 1;
    if (window.matchMedia('(min-width: 1280px)').matches) return 3;
    if (window.matchMedia('(min-width: 768px)').matches) return 2;
    return 1;
  });
  const panelRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingTile = useRef<string | null>(null);

  const scrollToY = (top: number) => {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    root.style.scrollBehavior = previous;
  };

  useEffect(() => {
    const syncCols = () => {
      if (window.matchMedia('(min-width: 1280px)').matches) setCols(3);
      else if (window.matchMedia('(min-width: 768px)').matches) setCols(2);
      else setCols(1);
    };
    syncCols();
    window.addEventListener('resize', syncCols);
    return () => window.removeEventListener('resize', syncCols);
  }, []);

  useEffect(() => {
    if (openId) sessionStorage.setItem(GRAPHIC_DESIGN_OPEN_KEY, openId);
    else sessionStorage.removeItem(GRAPHIC_DESIGN_OPEN_KEY);
  }, [openId]);

  useLayoutEffect(() => {
    if (loading) return;

    if (sessionStorage.getItem(GRAPHIC_DESIGN_RESTORE_KEY) === '1') {
      const saved = Number(sessionStorage.getItem(GRAPHIC_DESIGN_SCROLL_KEY) ?? '0');
      sessionStorage.removeItem(GRAPHIC_DESIGN_RESTORE_KEY);
      window.history.scrollRestoration = 'manual';
      scrollToY(Number.isFinite(saved) ? saved : 0);
      return;
    }

    if (openId && panelRef.current) {
      const top = panelRef.current.getBoundingClientRect().top + window.scrollY - 120;
      scrollToY(top);
      return;
    }

    const tileId = pendingTile.current;
    if (!tileId) return;
    pendingTile.current = null;
    const tile = tileRefs.current[tileId];
    if (!tile) return;
    const top = tile.getBoundingClientRect().top + window.scrollY - 160;
    scrollToY(top);
  }, [loading, openId, cols]);

  useEffect(() => {
    let cancelled = false;
    fetchGraphicsDesignPortfolio()
      .then((data) => {
        if (!cancelled) setCollections(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="relative z-20 min-h-screen overflow-hidden bg-void px-5 pb-16 pt-24 [overflow-anchor:none] sm:px-8">
      <div className="pointer-events-none absolute -right-6 -top-4 h-[52vmin] w-[52vmin] opacity-70">
        <BayerWash variant="corner" resolution={120} opacity={0.95} />
      </div>
      <div className="pointer-events-none absolute -bottom-8 -left-8 h-[46vmin] w-[46vmin] scale-[-1] opacity-60">
        <BayerWash variant="corner" resolution={110} opacity={0.9} />
      </div>

      <div className="relative mx-auto max-w-[1400px]">
        <Link to="/" className="btn-ghost mb-10 inline-flex items-center gap-2">
          <ArrowLeft size={16} strokeWidth={2.25} />
          Back home
        </Link>

        <header className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-micro text-mist/80">01 / DESIGN</p>
          <div className="relative mx-auto mt-5 inline-block">
            <span className="font-jp-stamp pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-base tracking-[0.18em] text-[#5b21b6] sm:text-lg">
              デザイン
            </span>
            <h1 className="font-display relative text-4xl leading-[0.9] text-ink sm:text-5xl md:text-6xl">
              Design
            </h1>
          </div>
          <p className="mx-auto mt-5 max-w-xl text-base text-white/65">
            Selected visual work organized by client. Open a client to look through the assets.
          </p>
        </header>

        {loading ? (
          <LoadingBlock label="Loading portfolio…" />
        ) : error ? (
          <div className="border border-rose-400/30 bg-void p-6">
            <p className="mb-2 font-mono text-lg text-rose-300">Failed to load portfolio</p>
            <p className="text-sm text-white/50">{error}</p>
          </div>
        ) : collections.length === 0 ? (
          <div className="border border-mist/30 bg-void p-6">
            <p className="font-display text-lg text-ink">No graphic design showcases yet</p>
            <p className="mt-2 text-sm text-white/50">
              Add entries in the Supabase graphics_design_collections and graphics_design_assets tables.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-2 xl:grid-cols-3">
            {collections.map((collection, index) => {
              const open = openId === collection.id;
              const openIndex = collections.findIndex((item) => item.id === openId);
              const panelAfter =
                openIndex >= 0
                  ? Math.min(collections.length - 1, Math.floor(openIndex / cols) * cols + cols - 1)
                  : -1;
              const openCollection = openIndex >= 0 ? collections[openIndex] : null;

              return (
                <Fragment key={collection.id}>
                  <button
                    type="button"
                    ref={(node) => {
                      tileRefs.current[collection.id] = node;
                    }}
                    aria-expanded={open}
                    onClick={() =>
                      setOpenId((current) => {
                        if (current === collection.id) {
                          pendingTile.current = collection.id;
                          return null;
                        }
                        return collection.id;
                      })
                    }
                    className={`flex h-full items-center gap-3 border border-mist/30 px-5 py-4 text-left ${
                      open ? 'bg-panel' : 'bg-void'
                    }`}
                  >
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-mist/35 bg-void text-mist">
                      <Palette size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-xl text-ink">{collection.client}</h2>
                      <p className="mt-1 line-clamp-2 text-sm text-white/65">{collection.summary}</p>
                    </div>
                    <ChevronDown
                      className={`shrink-0 text-mist/70 transition-transform ${open ? 'rotate-180' : ''}`}
                      size={18}
                      strokeWidth={2.25}
                    />
                  </button>
                  {index === panelAfter && openCollection && (
                    <div
                      ref={panelRef}
                      className="col-span-full border border-mist/30 bg-panel px-5 py-5"
                    >
                      <div className="mb-5 flex items-start justify-between gap-4 border-b border-mist/20 pb-4">
                        <div>
                          <p className="font-micro text-mist">Viewing</p>
                          <h3 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
                            {openCollection.client}
                          </h3>
                          <p className="mt-2 max-w-xl text-sm text-white/65">{openCollection.summary}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (openCollection) pendingTile.current = openCollection.id;
                            setOpenId(null);
                          }}
                          className="inline-flex h-14 w-14 shrink-0 items-center justify-center border border-mist bg-void text-ink hover:bg-panel"
                          aria-label={`Close ${openCollection.client}`}
                        >
                          <X size={28} strokeWidth={2.5} />
                        </button>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {openCollection.assets.map((asset) => (
                          <AssetCard
                            key={`${openCollection.id}-${asset.id}`}
                            cardKey={`${openCollection.id}-${asset.id}`}
                            asset={asset}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
