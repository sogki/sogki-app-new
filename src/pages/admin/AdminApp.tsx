import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AdminAuthProvider, useAdminAuth } from '../../context/AdminAuthContext';
import { AdminToastProvider } from '../../context/AdminToastContext';
import { useKeys } from '../../context/KeysContext';
import AdminToastViewport from '../../components/admin/AdminToastViewport';
import AdminConfirmDialog from '../../components/admin/AdminConfirmDialog';
import {
  LayoutDashboard,
  Palette,
  FileText,
  FolderGit2,
  Share2,
  PanelLeft,
  LogOut,
  Shield,
  Home,
  MessageCircle,
  Settings,
  Package,
  Layers,
  Percent,
  Briefcase,
  Mail,
  ExternalLink,
  Menu,
  X,
  ScanLine,
  StickyNote,
  BookOpen,
  Target,
  ClipboardList,
  FolderKanban,
  Gift,
} from 'lucide-react';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';
import AdminGraphics from './AdminGraphics';
import AdminBlogs from './AdminBlogs';
import AdminBlogEditorPage from './AdminBlogEditorPage';
import AdminProjects from './AdminProjects';
import AdminProjectEditorPage from './AdminProjectEditorPage';
import AdminSocial from './AdminSocial';
import AdminFooter from './AdminFooter';
import AdminHome from './AdminHome';
import AdminContact from './AdminContact';
import AdminSettings from './AdminSettings';
import AdminResourcePacks from './AdminResourcePacks';
import AdminBinderShowcase from './AdminBinderShowcase';
import AdminBinderEditorPage from './AdminBinderEditorPage';
import AdminMasterSetCompletion from './AdminMasterSetCompletion';
import AdminCvs from './AdminCvs';
import AdminMail from './AdminMail';
import AdminLifePage from './AdminLifePage';
import AdminGifts from './AdminGifts';
import AdminGiftEditorPage from './AdminGiftEditorPage';
import AdminGraphicsAssetPage from './AdminGraphicsAssetPage';
import SentinelLayout from './sentinel/SentinelLayout';
import SentinelDashboard from './sentinel/SentinelDashboard';
import SentinelScanner from './sentinel/SentinelScanner';
import SentinelTargets from './sentinel/SentinelTargets';
import SentinelFindings from './sentinel/SentinelFindings';
import SentinelHistory from './sentinel/SentinelHistory';
import SentinelReports from './sentinel/SentinelReports';
import SentinelSettings from './sentinel/SentinelSettings';
import HeaderLab from './sentinel/tools/HeaderLab';
import TlsInspector from './sentinel/tools/TlsInspector';
import RedirectMapper from './sentinel/tools/RedirectMapper';
import DisclosureAnalyzer from './sentinel/tools/DisclosureAnalyzer';
import HashEncodingLab from './sentinel/tools/HashEncodingLab';
import JwtDecoder from './sentinel/tools/JwtDecoder';
import PasswordStrength from './sentinel/tools/PasswordStrength';
import DnsMapper from './sentinel/tools/DnsMapper';
import EmailAuth from './sentinel/tools/EmailAuth';
import CspEvaluator from './sentinel/tools/CspEvaluator';
import CookieLab from './sentinel/tools/CookieLab';
import MethodProbe from './sentinel/tools/MethodProbe';
import AssetInventory from './sentinel/tools/AssetInventory';
import HstsPreload from './sentinel/tools/HstsPreload';
import ScanDiff from './sentinel/tools/ScanDiff';
import RegexLab from './sentinel/tools/RegexLab';
import HexUnicode from './sentinel/tools/HexUnicode';
import PemDecoder from './sentinel/tools/PemDecoder';
import SecretScanner from './sentinel/tools/SecretScanner';
import TimestampLab from './sentinel/tools/TimestampLab';
import Playbooks from './sentinel/tools/Playbooks';
import AttackChecklist from './sentinel/tools/AttackChecklist';
import LabFixtures from './sentinel/tools/LabFixtures';
import { SogkiMark } from '../../components/SogkiMark';

type NavItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Life',
    items: [
      { to: '/admin/scans', label: 'Scans', icon: ScanLine },
      { to: '/admin/notes', label: 'Notes', icon: StickyNote },
      { to: '/admin/reading', label: 'Reading', icon: BookOpen },
      { to: '/admin/job-search', label: 'Job Search', icon: ClipboardList },
      { to: '/admin/goals', label: 'Goals', icon: Target },
      { to: '/admin/life-projects', label: 'Life Projects', icon: FolderKanban },
    ],
  },
  {
    label: 'Content',
    items: [
      { to: '/admin/home', label: 'Home', icon: Home },
      { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
      { to: '/admin/contact', label: 'Contact', icon: MessageCircle },
      { to: '/admin/blogs', label: 'Blogs', icon: FileText },
    ],
  },
  {
    label: 'Portfolio',
    items: [
      { to: '/admin/graphics', label: 'Graphics', icon: Palette },
      { to: '/admin/binder-showcase', label: 'Binder showcase', icon: Layers },
      { to: '/admin/master-set-completion', label: 'Master set', icon: Percent },
    ],
  },
  {
    label: 'Tools',
    items: [
      { to: '/admin/mail', label: 'Mail', icon: Mail },
      { to: '/admin/cvs', label: 'CV Manager', icon: Briefcase },
      { to: '/admin/gifts', label: 'Gifts', icon: Gift },
      { to: '/admin/resourcepacks', label: 'Resource Packs', icon: Package },
    ],
  },
  {
    label: 'Security',
    items: [{ to: '/admin/sentinel', label: 'Sentinel', icon: Shield }],
  },
  {
    label: 'Site',
    items: [
      { to: '/admin/social', label: 'Social Links', icon: Share2 },
      { to: '/admin/footer', label: 'Footer', icon: PanelLeft },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

function AdminRoutes() {
  const { isAuthenticated, isLoading, handleCallback, logout, login } = useAdminAuth();
  const { keys } = useKeys();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    const error = params.get('error');
    if (token) {
      handleCallback(token);
      window.history.replaceState({}, '', location.pathname);
      navigate('/admin', { replace: true });
    }
    if (error && !token) {
      console.error('Auth error:', error);
    }
  }, [location.search, handleCallback, navigate, location.pathname]);

  // Close drawer whenever the route changes (mobile nav link tap).
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  // Prevent background scroll while mobile drawer is open.
  useEffect(() => {
    if (!mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  if (isLoading) {
    return (
      <div className="admin-poster flex min-h-screen items-center justify-center bg-void text-ink">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-mist border-t-transparent" />
          <span className="font-micro text-mist">Loading</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminLogin
        discordClientId={keys['DISCORD_CLIENT_ID'] ?? ''}
        onLogin={login}
      />
    );
  }

  return (
    <div className="admin-poster flex h-dvh overflow-hidden bg-void text-ink">
      {/* Desktop sidebar — fixed column; only main scrolls */}
      <aside className="hidden h-dvh w-64 shrink-0 flex-col border-r border-mist/30 bg-panel lg:flex">
        <AdminSidebarHeader />
        <AdminSidebarNav />
        <AdminSidebarFooter logout={logout} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation"
              className="fixed inset-0 z-40 bg-void/80 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-[min(18rem,88vw)] flex-col border-r border-mist/30 bg-panel lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
            >
              <div className="flex items-center justify-between border-b border-mist/25 px-4 py-3">
                <AdminSidebarHeader compact />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="border border-mist/35 bg-void p-2 text-mist hover:text-ink"
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>
              </div>
              <AdminSidebarNav />
              <AdminSidebarFooter logout={logout} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="z-30 flex shrink-0 items-center gap-3 border-b border-mist/30 bg-void px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="border border-mist/35 bg-panel p-2 text-ink"
            aria-label="Open navigation"
          >
            <Menu size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm text-ink">Admin</p>
            <p className="truncate font-micro text-mist/80">sogki.dev</p>
          </div>
          <SogkiMark size={28} />
        </header>

        <main className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="relative z-10 w-full max-w-none p-4 sm:p-5 lg:p-6 xl:p-8">
            <Routes>
              <Route index element={<AdminDashboard />} />
              <Route path="life" element={<Navigate to="/admin" replace />} />
              <Route path="scans" element={<AdminLifePage section="scans" />} />
              <Route path="notes" element={<AdminLifePage section="notes" />} />
              <Route path="reading" element={<AdminLifePage section="reading" />} />
              <Route path="job-search" element={<AdminLifePage section="job-search" />} />
              <Route path="goals" element={<AdminLifePage section="goals" />} />
              <Route path="life-projects" element={<AdminLifePage section="life-projects" />} />
              <Route path="home" element={<AdminHome />} />
              <Route path="projects" element={<AdminProjects />} />
              <Route path="projects/new" element={<AdminProjectEditorPage />} />
              <Route path="projects/:id" element={<AdminProjectEditorPage />} />
              <Route path="contact" element={<AdminContact />} />
              <Route path="graphics" element={<AdminGraphics />} />
              <Route path="graphics/assets/new" element={<AdminGraphicsAssetPage />} />
              <Route path="graphics/assets/:id" element={<AdminGraphicsAssetPage />} />
              <Route path="blogs" element={<AdminBlogs />} />
              <Route path="blogs/new" element={<AdminBlogEditorPage />} />
              <Route path="blogs/:id" element={<AdminBlogEditorPage />} />
              <Route path="resourcepacks" element={<AdminResourcePacks />} />
              <Route path="binder-showcase" element={<AdminBinderShowcase />} />
              <Route path="binder-showcase/new" element={<AdminBinderEditorPage />} />
              <Route path="binder-showcase/:id" element={<AdminBinderEditorPage />} />
              <Route path="master-set-completion" element={<AdminMasterSetCompletion />} />
              <Route path="mail" element={<AdminMail />} />
              <Route path="cvs" element={<AdminCvs />} />
              <Route path="gifts" element={<AdminGifts />} />
              <Route path="gifts/new" element={<AdminGiftEditorPage />} />
              <Route path="gifts/:id" element={<AdminGiftEditorPage />} />
              <Route path="sentinel" element={<SentinelLayout />}>
                <Route index element={<SentinelDashboard />} />
                <Route path="scanner" element={<SentinelScanner />} />
                <Route path="targets" element={<SentinelTargets />} />
                <Route path="findings" element={<SentinelFindings />} />
                <Route path="history" element={<SentinelHistory />} />
                <Route path="reports" element={<SentinelReports />} />
                <Route path="settings" element={<SentinelSettings />} />
                <Route path="tools/headers" element={<HeaderLab />} />
                <Route path="tools/tls" element={<TlsInspector />} />
                <Route path="tools/redirects" element={<RedirectMapper />} />
                <Route path="tools/disclosure" element={<DisclosureAnalyzer />} />
                <Route path="tools/dns" element={<DnsMapper />} />
                <Route path="tools/email-auth" element={<EmailAuth />} />
                <Route path="tools/csp" element={<CspEvaluator />} />
                <Route path="tools/cookies" element={<CookieLab />} />
                <Route path="tools/methods" element={<MethodProbe />} />
                <Route path="tools/assets" element={<AssetInventory />} />
                <Route path="tools/hsts" element={<HstsPreload />} />
                <Route path="tools/diff" element={<ScanDiff />} />
                <Route path="tools/hash" element={<HashEncodingLab />} />
                <Route path="tools/jwt" element={<JwtDecoder />} />
                <Route path="tools/password" element={<PasswordStrength />} />
                <Route path="tools/regex" element={<RegexLab />} />
                <Route path="tools/hex" element={<HexUnicode />} />
                <Route path="tools/pem" element={<PemDecoder />} />
                <Route path="tools/secrets" element={<SecretScanner />} />
                <Route path="tools/timestamp" element={<TimestampLab />} />
                <Route path="tools/playbooks" element={<Playbooks />} />
                <Route path="tools/checklist" element={<AttackChecklist />} />
                <Route path="tools/labfixtures" element={<LabFixtures />} />
              </Route>
              <Route path="social" element={<AdminSocial />} />
              <Route path="footer" element={<AdminFooter />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

function AdminSidebarHeader({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? '' : 'border-b border-mist/25 px-4 py-4'}>
      <div className="flex items-center gap-3">
        <SogkiMark size={32} />
        <div>
          <p className="font-display text-sm text-ink">Admin</p>
          <p className="font-micro text-mist/80">sogki.dev</p>
        </div>
      </div>
    </div>
  );
}

function AdminSidebarNav() {
  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="font-micro mb-1.5 px-2 text-mist/70">
            {group.label}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <AdminNavLink key={item.to} to={item.to} icon={item.icon}>
                {item.label}
              </AdminNavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function AdminSidebarFooter({ logout }: { logout: () => void }) {
  return (
    <div className="space-y-1 border-t border-mist/25 p-3">
      <a
        href="/"
        className="flex items-center gap-2 border border-transparent px-3 py-2 text-sm text-white/60 hover:border-mist/30 hover:bg-void hover:text-ink"
      >
        <ExternalLink size={15} />
        View site
      </a>
      <button
        type="button"
        onClick={logout}
        className="flex w-full items-center gap-2 border border-transparent px-3 py-2 text-sm text-white/60 hover:border-rose-400/40 hover:bg-void hover:text-rose-200"
      >
        <LogOut size={15} />
        Logout
      </button>
    </div>
  );
}

function AdminNavLink({
  to,
  icon: Icon,
  children,
}: {
  to: string;
  icon: React.ComponentType<{ size?: number }>;
  children: React.ReactNode;
}) {
  const location = useLocation();
  const isActive =
    location.pathname === to || (to !== '/admin' && location.pathname.startsWith(to));

  return (
    <Link to={to}>
      <motion.div
        className={`flex items-center gap-2.5 border px-2.5 py-2 text-sm transition-colors ${
          isActive
            ? 'border-mist/40 bg-void text-ink'
            : 'border-transparent text-white/60 hover:border-mist/25 hover:bg-void hover:text-ink'
        }`}
        whileTap={{ scale: 0.98 }}
      >
        <Icon size={16} />
        <span className="truncate">{children}</span>
      </motion.div>
    </Link>
  );
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <AdminToastProvider>
        <AdminRoutes />
        <AdminToastViewport />
        <AdminConfirmDialog />
      </AdminToastProvider>
    </AdminAuthProvider>
  );
}
