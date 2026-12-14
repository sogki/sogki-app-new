import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useAdminToast } from '../../context/AdminToastContext';
import { BayerWash } from '../../components/poster/BayerWash';
import { SogkiMark } from '../../components/SogkiMark';

interface AdminLoginProps {
  discordClientId: string;
  onLogin: (clientId: string) => void;
}

export default function AdminLogin({ discordClientId, onLogin }: AdminLoginProps) {
  const { toast } = useAdminToast();

  const handleLogin = () => {
    if (!discordClientId || discordClientId === 'YOUR_DISCORD_CLIENT_ID') {
      toast.error('Discord Client ID not configured. Add DISCORD_CLIENT_ID to the keys table.');
      return;
    }
    onLogin(discordClientId);
  };

  return (
    <div className="admin-poster relative flex min-h-screen items-center justify-center overflow-hidden bg-void text-ink">
      <div className="pointer-events-none absolute -right-10 top-10 h-[42vmin] w-[42vmin] opacity-55">
        <BayerWash variant="corner" resolution={100} opacity={0.8} />
      </div>
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-[36vmin] w-[36vmin] scale-[-1] opacity-40">
        <BayerWash variant="corner" resolution={90} opacity={0.75} />
      </div>

      <motion.div
        className="relative z-10 max-w-md px-8 text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <SogkiMark size={56} className="mx-auto border border-mist/40" title="Sogki" />
        <p className="font-micro mt-8 text-mist/80">Admin</p>
        <h1 className="font-display mt-3 text-4xl text-ink sm:text-5xl">Sogki.dev</h1>
        <p className="mt-4 text-sm text-white/65">Sign in with Discord to continue</p>
        <button
          type="button"
          onClick={handleLogin}
          className="btn-solid mx-auto mt-8"
        >
          <MessageCircle size={18} strokeWidth={2.25} />
          Login with Discord
        </button>
        <p className="mt-6 text-xs text-white/45">
          Only the configured Discord user ID can access this panel.
        </p>
      </motion.div>
    </div>
  );
}
