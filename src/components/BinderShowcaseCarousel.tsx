import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BinderShowcaseImage } from '../lib/siteData';
import { smoothEase } from '../lib/motionPresets';

type BinderShowcaseCarouselProps = {
  images: BinderShowcaseImage[];
  alt: string;
};

const MAX_MAIN_H = 'min(72vh, 520px)';

export const BinderShowcaseCarousel: React.FC<BinderShowcaseCarouselProps> = ({ images, alt }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = images.length;
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0;
  const current = images[safeIndex];
  const prevIdx = count > 1 ? (safeIndex - 1 + count) % count : 0;
  const nextIdx = count > 1 ? (safeIndex + 1) % count : 0;

  const go = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setIndex((currentIndex) => (currentIndex + delta + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setIndex((currentIndex) => (currentIndex + 1) % count);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  const imageIds = useMemo(() => images.map((image) => image.id).join(','), [images]);
  useEffect(() => {
    setIndex(0);
  }, [imageIds]);

  if (count === 0) return null;

  if (count === 1 && current) {
    return (
      <div className="mx-auto w-full max-w-lg border border-mist/30 bg-[#090812] p-3">
        <img
          src={current.public_url}
          alt={alt}
          className="mx-auto w-full object-contain"
          style={{ maxHeight: MAX_MAIN_H }}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className="relative w-full select-none outline-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          go(-1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          go(1);
        }
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label={alt}
      tabIndex={0}
    >
      <div className="overflow-hidden border border-mist/30 bg-[#090812] px-3 py-6 sm:px-5 sm:py-8">
        <div className="flex items-center justify-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => go(-1)}
            className="relative w-[18%] min-w-[72px] max-w-[140px] shrink-0 overflow-hidden border border-mist/25"
            aria-label="Previous image"
          >
            <img
              src={images[prevIdx].public_url}
              alt=""
              className="aspect-[3/4] w-full object-cover opacity-50"
              loading="lazy"
            />
            <span className="absolute left-1/2 top-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-mist bg-void text-ink">
              <ChevronLeft size={22} strokeWidth={2.25} />
            </span>
          </button>

          <div className="relative z-[1] flex min-w-0 max-w-[min(100%,440px)] flex-1 items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
              {current && (
                <motion.img
                  key={current.id}
                  src={current.public_url}
                  alt={alt}
                  loading="lazy"
                  className="w-full border border-mist/20 object-contain"
                  style={{ maxHeight: MAX_MAIN_H }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: smoothEase }}
                />
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            className="relative w-[18%] min-w-[64px] max-w-[140px] shrink-0 overflow-hidden border border-mist/20"
            aria-label="Next image"
          >
            <img
              src={images[nextIdx].public_url}
              alt=""
              className="aspect-[3/4] w-full object-cover opacity-50"
              loading="lazy"
            />
            <span className="absolute left-1/2 top-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-mist bg-void text-ink">
              <ChevronRight size={22} strokeWidth={2.25} />
            </span>
          </button>
        </div>

        <div className="mt-5 flex justify-center gap-2">
          {images.map((image, imageIndex) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setIndex(imageIndex)}
              className="inline-flex h-8 items-center px-0.5"
              aria-label={`Image ${imageIndex + 1} of ${count}`}
              aria-current={imageIndex === safeIndex}
            >
              <span
                className={`block h-2 border border-mist/40 ${
                  imageIndex === safeIndex ? 'w-8 bg-pulse' : 'w-2 bg-void'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
