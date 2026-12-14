import { AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import AdminButton from '../../components/admin/AdminButton';

type AdminPageLayoutProps = {
  title?: string;
  titleJp?: string;
  description?: string;
  /** Hide title/description header (e.g. dashboard uses its own welcome hero). */
  hideHeader?: boolean;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

export default function AdminPageLayout({
  title,
  titleJp,
  description,
  hideHeader = false,
  loading,
  error,
  onRetry,
  actions,
  children,
}: AdminPageLayoutProps) {
  const showHeader = !hideHeader && Boolean(title || actions);

  return (
    <div className="relative">
      {showHeader && (
        <div className="relative mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            {title && (
              <div className="relative inline-block">
                {titleJp && (
                  <span className="font-jp-stamp pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-sm tracking-[0.12em] text-[#5b21b6] sm:text-base">
                    {titleJp}
                  </span>
                )}
                <h1 className="font-display relative text-3xl text-ink sm:text-4xl">{title}</h1>
              </div>
            )}
            {description && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65">{description}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-3 border border-mist/30 bg-void px-5 py-12">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-mist border-t-transparent" />
          <span className="text-sm text-white/60">Loading...</span>
        </div>
      ) : error ? (
        <motion.div
          className="border border-rose-400/40 bg-void p-5"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex gap-3">
            <AlertCircle className="mt-0.5 shrink-0 text-rose-200" size={18} />
            <div>
              <p className="text-sm font-medium text-ink">{error}</p>
              {(error.toLowerCase().includes('admin-api') || error.toLowerCase().includes('deploy')) && (
                <p className="mt-2 text-xs text-white/55">
                  Run:{' '}
                  <code className="border border-mist/30 bg-panel px-1.5 py-0.5 font-mono text-mist">
                    npx supabase functions deploy admin-api
                  </code>
                </p>
              )}
              {onRetry && (
                <AdminButton variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
                  <RefreshCw size={14} />
                  Retry
                </AdminButton>
              )}
            </div>
          </div>
        </motion.div>
      ) : (
        children
      )}
    </div>
  );
}
