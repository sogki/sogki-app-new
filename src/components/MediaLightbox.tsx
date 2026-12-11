import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { getMediaType, toSogkiImageProxyUrl } from '../utils/imageLinks';

type MediaLightboxProps = {
  links: string[];
  startIndex?: number;
  onClose: () => void;
};

function fileNameFromUrl(url: string) {
  try {
    const path = new URL(url, window.location.origin).pathname;
    const name = decodeURIComponent(path.split('/').pop() || 'download');
    return name || 'download';
  } catch {
    return 'download';
  }
}

async function downloadUrl(url: string) {
  const name = fileNameFromUrl(url);
  const response = await fetch(url);
  if (!response.ok) throw new Error('Download failed');
  const blob = await response.blob();
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(href);
}

export function MediaLightbox({ links, startIndex = 0, onClose }: MediaLightboxProps) {
  const [activeIndex, setActiveIndex] = useState(startIndex);
  const [proxyFailures, setProxyFailures] = useState<Record<number, boolean>>({});
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const hasMedia = links.length > 0;
  const canSlide = links.length > 1;
  const activeOriginalUrl = links[activeIndex] ?? '';
  const activeMediaType = activeOriginalUrl ? getMediaType(activeOriginalUrl) : 'image';
  const activeProxyUrl =
    activeOriginalUrl && activeMediaType === 'image'
      ? toSogkiImageProxyUrl(activeOriginalUrl)
      : activeOriginalUrl;
  const useDirectUrl = Boolean(proxyFailures[activeIndex]);
  const activeDisplayUrl = useDirectUrl ? activeOriginalUrl : activeProxyUrl;
  const canDownload = Boolean(activeOriginalUrl);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (!canSlide) return;
      if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev === 0 ? links.length - 1 : prev - 1));
      }
      if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === links.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canSlide, links.length, onClose]);

  const download = async () => {
    if (!activeOriginalUrl) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      await downloadUrl(activeOriginalUrl);
    } catch {
      try {
        await downloadUrl(activeProxyUrl);
      } catch {
        setDownloadError('Could not download this file.');
      }
    } finally {
      setDownloading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex flex-col bg-void/95 px-4 py-5 sm:px-8" role="dialog" aria-modal="true" aria-label="Media viewer">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
        <p className="font-mono text-sm text-mist">
          {hasMedia ? `${activeIndex + 1} / ${links.length}` : 'No media'}
        </p>
        <div className="flex items-center gap-2">
          {canDownload && (
            <button type="button" onClick={download} disabled={downloading} className="btn-solid h-14 px-4 text-sm">
              <Download size={18} strokeWidth={2.25} />
              {downloading ? 'Downloading…' : 'Download'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-14 w-14 items-center justify-center border border-mist bg-void text-ink hover:bg-panel"
            aria-label="Close viewer"
          >
            <X size={28} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div className="relative mx-auto mt-4 flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center">
        {hasMedia ? (
          activeMediaType === 'video' ? (
            <video
              key={activeDisplayUrl}
              src={activeDisplayUrl}
              className="max-h-full max-w-full object-contain"
              controls
              playsInline
              preload="metadata"
            />
          ) : (
            <img
              key={activeDisplayUrl}
              src={activeDisplayUrl}
              alt=""
              className="max-h-full max-w-full object-contain"
              onError={() => {
                if (!proxyFailures[activeIndex]) {
                  setProxyFailures((prev) => ({ ...prev, [activeIndex]: true }));
                }
              }}
            />
          )
        ) : (
          <p className="text-sm text-white/60">Nothing to show.</p>
        )}

        {canSlide && (
          <>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev === 0 ? links.length - 1 : prev - 1))}
              aria-label="Previous"
              className="absolute left-0 inline-flex h-12 w-12 items-center justify-center border border-mist/40 bg-void text-ink hover:border-mist"
            >
              <ChevronLeft size={22} strokeWidth={2.25} />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev === links.length - 1 ? 0 : prev + 1))}
              aria-label="Next"
              className="absolute right-0 inline-flex h-12 w-12 items-center justify-center border border-mist/40 bg-void text-ink hover:border-mist"
            >
              <ChevronRight size={22} strokeWidth={2.25} />
            </button>
          </>
        )}
      </div>

      {downloadError && <p className="mt-3 text-center text-sm text-rose-300">{downloadError}</p>}
    </div>,
    document.body
  );
}
