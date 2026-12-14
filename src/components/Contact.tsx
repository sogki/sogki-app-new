import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, MessageCircle, Send } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { getString } from '../lib/siteContent';
import { submitContactForm } from '../lib/contactForm';
import { fadeUp, sectionViewport } from '../lib/motionPresets';
import { BayerWash } from './poster/BayerWash';

export const Contact: React.FC = () => {
  const { siteContent } = useSiteData();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const jp = getString(siteContent, 'contact.section_title_jp', '連絡を取る');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSending(true);
    try {
      await submitContactForm({ name, email, subject, message, website });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="relative overflow-hidden pb-24 pt-20 sm:pb-28 sm:pt-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          maskImage: 'linear-gradient(to bottom, #000 0%, #000 58%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 58%, transparent 100%)',
        }}
      >
        <BayerWash variant="horizon" resolution={200} opacity={0.9} />
        <div className="absolute inset-0 bg-gradient-to-r from-void/20 via-void/55 to-void" />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent via-void/85 to-void" />

      <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.7fr)] lg:gap-20">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={sectionViewport}
          variants={fadeUp}
        >
          <p className="font-jp text-base text-mist">{jp}</p>
          <p className="font-micro mt-2 text-mist/50">05 / CONTACT</p>
          <h2 className="font-display mt-3 text-5xl text-ink sm:text-6xl md:text-7xl">
            {getString(siteContent, 'contact.section_title', 'Get in touch')}
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/55">
            {getString(
              siteContent,
              'contact.description',
              'Drop a note here if you want. I usually reply in a day or two.'
            )}
          </p>

          <div className="mt-10 border border-mist/25 bg-panel p-5 sm:p-7">
            {sent ? (
              <div className="py-6">
                <p className="font-display text-2xl text-ink">Message sent.</p>
                <p className="mt-2 text-sm text-white/50">Thanks. I&apos;ll get back to you soon.</p>
                <button type="button" onClick={() => setSent(false)} className="btn-ghost mt-6">
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="font-micro mb-1.5 block text-mist/65">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="field"
                      placeholder="Jay…"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="font-micro mb-1.5 block text-mist/65">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      required
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      spellCheck={false}
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="field"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-subject" className="font-micro mb-1.5 block text-mist/65">
                    Subject (optional)
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    autoComplete="off"
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                    className="field"
                    placeholder="Project inquiry, collab…"
                  />
                </div>
                <div>
                  <label htmlFor="contact-message" className="font-micro mb-1.5 block text-mist/65">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={5}
                    autoComplete="off"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    className="field resize-none"
                    placeholder="What do you want to build?"
                  />
                </div>
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                />
                {error && (
                  <p className="text-sm text-rose-300" role="alert" aria-live="polite">
                    {error}
                  </p>
                )}
                <button type="submit" disabled={sending} className="btn-solid w-full sm:w-auto">
                  {sending ? (
                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Send size={18} aria-hidden="true" />
                  )}
                  {sending ? 'Sending…' : 'Send message'}
                </button>
              </form>
            )}
          </div>
        </motion.div>

        <aside className="flex flex-col justify-between gap-10 border-t border-mist/20 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-24">
          <div>
            <p className="font-micro text-mist/50">Direct</p>
            <a
              href="https://discord.com/users/sogki"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost mt-4 inline-flex items-center gap-3"
            >
              <MessageCircle size={18} className="text-mist" />
              Discord {getString(siteContent, 'contact.discord_handle', '@sogki')}
            </a>
          </div>
          <div className="space-y-3">
            <p className="font-micro text-mist/45">Index</p>
            {[
              { href: '#home', label: 'Home', jp: '家' },
              { href: '#about', label: 'About', jp: '私' },
              { href: '#projects', label: 'Work', jp: '作' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex items-baseline justify-between border-b border-mist/15 py-2 text-sm text-white/55 hover:text-ink"
              >
                <span>{item.label}</span>
                <span className="font-jp text-mist">{item.jp}</span>
              </a>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
};
