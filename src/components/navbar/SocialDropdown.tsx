import { AnimatePresence, motion } from 'framer-motion';
import { useSiteData } from '../../context/SiteDataContext';
import { socialIcon } from '../socialIcons';

interface SocialDropdownProps {
  isOpen: boolean;
  isScrolled?: boolean;
}

export const SocialDropdown: React.FC<SocialDropdownProps> = ({ isOpen }) => {
  const { socialLinks } = useSiteData();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="absolute right-0 top-full z-50 mt-2 min-w-64 origin-top border border-mist/30 bg-panel p-2"
          initial={{ opacity: 0, y: -6, scaleY: 0.96 }}
          animate={{ opacity: 1, y: 0, scaleY: 1 }}
          exit={{ opacity: 0, y: -4, scaleY: 0.98 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          role="menu"
          aria-label="Social links"
        >
          <p className="font-micro px-2 pb-2 text-mist/60">Social</p>
          {socialLinks.length === 0 ? (
            <p className="px-2 py-3 text-sm text-white/45">No social links yet.</p>
          ) : (
            socialLinks.map((social) => (
              <a
                key={social.id || social.platform}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                className="group block border border-transparent px-2 py-2 hover:border-mist/25 hover:bg-[#120f1c]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-mist">
                    {socialIcon(social.platform, 16)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium capitalize text-ink group-hover:text-mist">
                      {social.platform}
                    </div>
                    {social.handle && (
                      <div className="font-mono text-[11px] text-mist/70">{social.handle}</div>
                    )}
                    {social.description && (
                      <div className="mt-1 text-xs text-white/45">{social.description}</div>
                    )}
                  </div>
                </div>
              </a>
            ))
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
