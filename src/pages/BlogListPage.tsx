import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import { fetchBlogs, type Blog } from '../lib/siteData';
import { BayerWash } from '../components/poster/BayerWash';
import { LoadingBlock } from '../components/poster/LoadingBlock';

function formatDate(iso: string | null) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function BlogListPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs()
      .then(setBlogs)
      .catch(() => setBlogs([]))
      .finally(() => setLoading(false));
  }, []);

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

        <header className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-micro text-mist/80">01 / BLOG</p>
          <div className="relative mx-auto mt-5 inline-block">
            <span className="font-jp-stamp pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-base tracking-[0.18em] text-[#5b21b6] sm:text-lg">
              ブログ
            </span>
            <h1 className="font-display relative text-4xl leading-[0.9] text-ink sm:text-5xl md:text-6xl">
              Blog
            </h1>
          </div>
          <p className="mx-auto mt-5 max-w-xl text-base text-white/65">
            Notes on engineering, design, and the products in between.
          </p>
        </header>

        {loading ? (
          <LoadingBlock label="Loading posts…" />
        ) : blogs.length === 0 ? (
          <div className="border border-mist/30 bg-void px-6 py-16 text-center">
            <FileText className="mx-auto mb-4 text-mist" size={28} strokeWidth={2.25} />
            <p className="font-display text-2xl text-ink">No posts yet</p>
            <p className="mt-2 text-sm text-white/55">Check back when the next note is up.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {blogs.map((blog, index) => (
              <Link
                key={blog.id}
                to={`/blog/${blog.slug}`}
                className="group flex h-full flex-col border border-mist/30 bg-void transition-colors hover:bg-panel"
              >
                {blog.preview_image_url && (
                  <div className="border-b border-mist/20 bg-[#090812]">
                    <img
                      src={blog.preview_image_url}
                      alt=""
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col px-5 py-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
                      {formatDate(blog.published_at)}
                    </p>
                    <span className="font-mono text-[10px] text-white/40">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h2 className="font-display mt-3 text-2xl leading-tight text-ink">{blog.title}</h2>
                  {blog.excerpt && (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/65">{blog.excerpt}</p>
                  )}
                  <span className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
                    Read
                    <ArrowRight size={16} strokeWidth={2.25} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
