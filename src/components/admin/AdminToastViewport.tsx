import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useAdminToast, type AdminToastVariant } from '../../context/AdminToastContext';

const styles: Record<
  AdminToastVariant,
  { border: string; bg: string; icon: typeof CheckCircle2; iconClass: string }
> = {
  success: {
    border: 'border-emerald-300/40',
    bg: 'bg-void',
    icon: CheckCircle2,
    iconClass: 'text-emerald-300',
  },
  error: {
    border: 'border-rose-300/50',
    bg: 'bg-void',
    icon: AlertCircle,
    iconClass: 'text-rose-200',
  },
  info: {
    border: 'border-mist/40',
    bg: 'bg-void',
    icon: Info,
    iconClass: 'text-mist',
  },
};

export default function AdminToastViewport() {
  const { toasts, dismiss } = useAdminToast();

  return (
    <div className="admin-poster pointer-events-none fixed top-4 right-4 left-4 z-[100] flex flex-col gap-2 sm:left-auto sm:w-[min(100vw-2rem,22rem)]">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const style = styles[toast.variant];
          const Icon = style.icon;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto flex items-start gap-3 border ${style.border} ${style.bg} px-3.5 py-3`}
              role="status"
            >
              <Icon size={18} className={`${style.iconClass} mt-0.5 shrink-0`} />
              <p className="flex-1 text-sm leading-snug text-ink">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="shrink-0 border border-transparent p-1 text-mist hover:border-mist/40 hover:text-ink"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
