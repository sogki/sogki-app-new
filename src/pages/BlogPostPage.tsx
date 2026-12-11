import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { fetchBlogBySlug } from '../lib/siteData';
import { BayerWash } from '../components/poster/BayerWash';
import { LoadingBlock } from '../components/poster/LoadingBlock';

function readingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function formatDate(iso: string | null) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Awaited<ReturnType<typeof fetchBlogBySlug>>>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchBlogBySlug(slug)
      .then(setBlog)
      .catch(() => setBlog(null))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <article className="relative z-20 min-h-screen overflow-hidden bg-void px-5 pb-20 pt-24 sm:px-8">
      <div className="pointer-events-none absolute -right-10 top-16 h-[42vmin] w-[42vmin] opacity-55">
        <BayerWash variant="corner" resolution={100} opacity={0.8} />
      </div>
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-[36vmin] w-[36vmin] scale-[-1] opacity-40">
        <BayerWash variant="corner" resolution={90} opacity={0.75} />
      </div>

      <div className="relative mx-auto max-w-3xl">
        <Link to="/blog" className="btn-ghost inline-flex items-center gap-2">
          <ArrowLeft size={16} strokeWidth={2.25} />
          Back to blog
        </Link>

        {loading ? (
          <LoadingBlock label="Loading post…" />
        ) : !blog ? (
          <div className="mt-14 border border-mist/30 bg-void px-6 py-12">
            <p className="font-micro text-mist/80">BLOG</p>
            <h1 className="font-display mt-4 text-4xl text-ink">Post not found</h1>
            <p className="mt-3 text-sm text-white/60">That note isn’t published, or the link is out of date.</p>
          </div>
        ) : (
          <>
            <header className="mx-auto mt-12 max-w-2xl text-center">
              <p className="font-micro text-mist/80">BLOG</p>
              <h1 className="font-display mt-5 text-4xl leading-[0.95] text-ink sm:text-5xl">{blog.title}</h1>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
                <span className="inline-flex items-center gap-2">
                  <Calendar size={16} strokeWidth={2.25} />
                  {formatDate(blog.published_at)}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock size={16} strokeWidth={2.25} />
                  {readingTime(blog.content)} min read
                </span>
              </div>
            </header>

            {blog.preview_image_url && (
              <div className="mt-10 border border-mist/30 bg-[#090812]">
                <img
                  src={blog.preview_image_url}
                  alt=""
                  className="mx-auto max-h-[520px] w-full object-contain"
                />
              </div>
            )}

            <div className="blog-content mt-10">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{blog.content}</ReactMarkdown>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
