import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { DitherField } from '../../components/poster/DitherField';
import { BayerWash } from '../../components/poster/BayerWash';
import { SogkiMark } from '../../components/SogkiMark';
import { GiftCard } from '../../components/gift/GiftCard';
import { Confetti } from '../../components/gift/Confetti';
import {
  fetchGiftState,
  GiftApiError,
  resolveAccessCode,
  revealGiftCard,
  saveAccessCode,
  type GiftState,
} from '../../lib/giftApi';
import { formatWait } from '../../lib/giftTime';
import { easeEnter } from '../../lib/motionPresets';

type Phase =
  | { kind: 'loading' }
  | { kind: 'ready'; state: GiftState }
  | { kind: 'not_found' }
  | { kind: 'needs_code'; wrong: boolean }
  | { kind: 'error' };

function useNoIndex(title: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;
    const robots = document.querySelector('meta[name="robots"]');
    const prevRobots = robots?.getAttribute('content') ?? null;
    robots?.setAttribute('content', 'noindex, nofollow');
    return () => {
      document.title = prevTitle;
      if (robots && prevRobots !== null) robots.setAttribute('content', prevRobots);
    };
  }, [title]);
}

function Shell({
  recipient,
  children,
}: {
  recipient?: string;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <div className="relative min-h-screen overflow-x-clip bg-void text-ink">
      <DitherField />
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        <div className="absolute -right-10 top-16 h-[42vmin] w-[42vmin] opacity-55">
          <BayerWash variant="corner" resolution={100} opacity={0.8} animate={!reduced} />
        </div>
        <div className="absolute -bottom-16 -left-12 h-[36vmin] w-[36vmin] scale-[-1] opacity-40">
          <BayerWash variant="corner" resolution={90} opacity={0.75} animate={false} />
        </div>
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1100px] flex-col px-5 pb-14 pt-6 sm:px-8 sm:pt-8">
        <div className="mb-12 flex items-center justify-between border border-mist/25 bg-void/90 px-4 py-2.5 backdrop-blur-md">
          <a
            href="https://sogki.dev"
            className="inline-flex items-center gap-2.5 text-ink transition-colors hover:text-mist"
          >
            <SogkiMark size={20} />
            <span className="font-display text-sm tracking-tight">Sogki.dev</span>
          </a>
          <span className="font-micro text-mist/75">
            {recipient ? `FOR ${recipient.toUpperCase()}` : 'GIFT'}
          </span>
        </div>

        <main className="flex-1">{children}</main>

        <footer className="mt-20 flex items-center justify-between border-t border-mist/15 pt-6 text-xs text-white/45">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist/60">
            sogki.dev
          </span>
        </footer>
      </div>
    </div>
  );
}

function CenterMessage({
  kicker,
  title,
  body,
  children,
}: {
  kicker: string;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-md flex-col items-center justify-center text-center">
      <p className="font-micro text-mist/80">{kicker}</p>
      <h1 className="font-display mt-5 text-4xl leading-[0.95] text-ink sm:text-5xl">{title}</h1>
      <p className="mt-5 text-base text-white/65">{body}</p>
      {children}
    </div>
  );
}

export default function GiftApp({ slug }: { slug: string }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' });
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [justRevealed, setJustRevealed] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [codeInput, setCodeInput] = useState('');
  const codeRef = useRef('');
  const skewRef = useRef(0);

  const syncClock = useCallback((serverTime: string | null) => {
    const t = serverTime ? Date.parse(serverTime) : NaN;
    if (Number.isFinite(t)) skewRef.current = t - Date.now();
  }, []);

  const load = useCallback(async () => {
    try {
      const state = await fetchGiftState(slug, codeRef.current);
      syncClock(state.server_time);
      setPhase({ kind: 'ready', state });
    } catch (e) {
      if (e instanceof GiftApiError) {
        if (e.code === 'not_found') return setPhase({ kind: 'not_found' });
        if (e.code === 'invalid_code') {
          return setPhase({ kind: 'needs_code', wrong: Boolean(codeRef.current) });
        }
      }
      setPhase({ kind: 'error' });
    }
  }, [slug, syncClock]);

  useEffect(() => {
    codeRef.current = resolveAccessCode(slug);
    void load();
  }, [slug, load]);

  const state = phase.kind === 'ready' ? phase.state : null;
  const nextRevealAt = state?.next_reveal_at ?? null;

  useEffect(() => {
    if (!nextRevealAt) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [nextRevealAt]);

  const remainingMs = nextRevealAt ? Date.parse(nextRevealAt) - (now + skewRef.current) : 0;
  const cooling = remainingMs > 0;

  const [waitOpen, setWaitOpen] = useState(false);
  const waitTimerRef = useRef<number | undefined>(undefined);
  const [confettiKey, setConfettiKey] = useState(0);
  const confettiTimerRef = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      window.clearTimeout(waitTimerRef.current);
      window.clearTimeout(confettiTimerRef.current);
    },
    []
  );
  useEffect(() => {
    if (!confettiKey) return;
    const t = window.setTimeout(() => setConfettiKey(0), 4200);
    return () => window.clearTimeout(t);
  }, [confettiKey]);
  useEffect(() => {
    if (!cooling) setWaitOpen(false);
  }, [cooling]);
  useEffect(() => {
    if (!waitOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWaitOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [waitOpen]);

  const pageTitle = state ? state.title || `For ${state.recipient_name || 'you'}` : 'Gift';
  useNoIndex(`${pageTitle} | Sogki.dev`);

  const labelsByPosition = useMemo(() => {
    const map = new Map<number, string>();
    state?.revealed.forEach((r) => map.set(r.position, r.label));
    return map;
  }, [state]);

  const lockedByPosition = useMemo(() => {
    const map = new Map<number, string>();
    state?.locked?.forEach((c) => map.set(c.position, c.label));
    return map;
  }, [state]);

  const handleReveal = async (position: number) => {
    if (pendingIndex !== null || !state || state.all_revealed) return;
    if (cooling) {
      setWaitOpen(true);
      return;
    }
    setPendingIndex(position);
    setNotice(null);
    setJustRevealed(null);
    try {
      const res = await revealGiftCard(slug, codeRef.current, position);
      syncClock(res.server_time);
      setNow(Date.now());
      setJustRevealed(res.item.label);
      if (!reduced) {
        window.clearTimeout(confettiTimerRef.current);
        // Fire as the card lands face-up.
        confettiTimerRef.current = window.setTimeout(() => setConfettiKey(Date.now()), 350);
      }
      setPhase((prev) =>
        prev.kind === 'ready'
          ? {
              kind: 'ready',
              state: {
                ...prev.state,
                revealed: [...prev.state.revealed, res.item].sort((a, b) => a.position - b.position),
                all_revealed: res.all_revealed,
                locked: res.locked ?? prev.state.locked,
                next_reveal_at: res.next_reveal_at,
              },
            }
          : prev
      );
      // Let the card flip play, then tell them when to come back.
      if (!res.all_revealed && res.next_reveal_at) {
        const wait = Date.parse(res.next_reveal_at) - (Date.now() + skewRef.current);
        if (wait > 0) {
          window.clearTimeout(waitTimerRef.current);
          waitTimerRef.current = window.setTimeout(() => setWaitOpen(true), reduced ? 400 : 1600);
        }
      }
    } catch (e) {
      if (e instanceof GiftApiError) {
        syncClock(e.serverTime);
        if (e.code === 'cooling_down') {
          setWaitOpen(true);
          setPhase((prev) =>
            prev.kind === 'ready'
              ? { kind: 'ready', state: { ...prev.state, next_reveal_at: e.nextRevealAt } }
              : prev
          );
        } else if (e.code === 'position_taken' || e.code === 'all_revealed') {
          setNotice('That card was already opened. Refreshing…');
          await load();
        } else if (e.code === 'network_error') {
          setNotice("Couldn't reach the server. Check your connection and try again.");
        } else {
          setNotice('Something went wrong opening that card. Try again in a moment.');
        }
      } else {
        setNotice('Something went wrong opening that card. Try again in a moment.');
      }
    } finally {
      setPendingIndex(null);
    }
  };

  const submitCode = (e: React.FormEvent) => {
    e.preventDefault();
    const code = codeInput.trim();
    if (!code) return;
    codeRef.current = code;
    saveAccessCode(slug, code);
    setPhase({ kind: 'loading' });
    void load();
  };

  if (phase.kind === 'loading') {
    return (
      <Shell>
        <div
          className="flex min-h-[55vh] items-center justify-center gap-3 text-sm text-white/60"
          role="status"
        >
          <Loader2 className="animate-spin text-mist" size={20} />
          <span className="font-mono text-xs uppercase tracking-[0.14em]">Loading gift…</span>
        </div>
      </Shell>
    );
  }

  if (phase.kind === 'not_found') {
    return (
      <Shell>
        <CenterMessage
          kicker="404 / GIFT"
          title="No gift here"
          body="This link doesn't lead to an active gift page. Double-check the address you were sent."
        />
      </Shell>
    );
  }

  if (phase.kind === 'needs_code') {
    return (
      <Shell>
        <CenterMessage
          kicker="01 / ACCESS"
          title="Enter code"
          body={
            phase.wrong
              ? "That code didn't match. Check the link you were sent and try again."
              : 'Enter the access code from the link you were sent.'
          }
        >
          <form onSubmit={submitCode} className="mt-7 flex w-full gap-2">
            <input
              className="field"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Access code"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-label="Access code"
            />
            <button type="submit" className="btn-solid shrink-0" disabled={!codeInput.trim()}>
              Open
            </button>
          </form>
        </CenterMessage>
      </Shell>
    );
  }

  if (phase.kind === 'error' || !state) {
    return (
      <Shell>
        <CenterMessage
          kicker="ERROR"
          title="Couldn't load"
          body="Something went wrong loading this page. Give it a moment and try again."
        >
          <button
            type="button"
            className="btn-solid mt-7"
            onClick={() => {
              setPhase({ kind: 'loading' });
              void load();
            }}
          >
            Try again
          </button>
        </CenterMessage>
      </Shell>
    );
  }

  const heading = state.title || `For ${state.recipient_name || 'you'}`;
  const cardLocked = cooling || state.all_revealed || pendingIndex !== null;
  return (
    <Shell recipient={state.recipient_name}>
      <motion.header
        className="mx-auto mb-12 max-w-2xl text-center"
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: easeEnter }}
      >
        <p className="font-micro text-mist/80">
          01 / {state.recipient_name ? state.recipient_name.toUpperCase() : 'GIFT'}
        </p>
        <h1 className="font-display mt-5 break-words text-4xl leading-[0.95] text-ink sm:text-5xl md:text-6xl">
          {heading}
        </h1>
        {state.message ? (
          <p className="mx-auto mt-5 max-w-xl whitespace-pre-line text-base text-white/65">
            {state.message}
          </p>
        ) : null}
      </motion.header>

      <section className="mx-auto mb-8 max-w-[920px] space-y-3 empty:hidden" aria-live="polite">
        <AnimatePresence>
          {justRevealed ? (
            <motion.div
              key={justRevealed}
              className="flex items-center justify-between gap-4 border border-mist/50 bg-panel px-5 py-3.5 text-sm"
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <span className="text-white/70">
                You revealed <strong className="font-semibold text-ink">{justRevealed}</strong>
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
                Opened
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {notice ? (
          <p
            role="alert"
            className="border border-rose-400/40 bg-void px-5 py-3.5 text-sm text-rose-200"
          >
            {notice}
          </p>
        ) : null}
      </section>

      <section
        className="mx-auto flex max-w-[920px] flex-wrap justify-center gap-3 sm:gap-5"
        aria-label="Gift cards"
      >
        {Array.from({ length: state.total_cards }, (_, i) => (
          <div
            key={i}
            className="w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.625rem)] md:w-[calc(33.333%-0.84rem)]"
          >
            <GiftCard
              index={i}
              label={labelsByPosition.get(i)}
              missedLabel={lockedByPosition.get(i)}
              locked={cardLocked && pendingIndex !== i}
              pending={pendingIndex === i}
              onReveal={(pos) => void handleReveal(pos)}
            />
          </div>
        ))}
      </section>

      {state.total_cards === 0 ? (
        <p className="text-center font-mono text-xs uppercase tracking-[0.14em] text-white/50">
          No cards added yet
        </p>
      ) : null}

      {confettiKey ? <Confetti key={confettiKey} /> : null}

      <AnimatePresence>
        {waitOpen && cooling ? (
          <motion.div
            key="wait"
            className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 px-5 backdrop-blur-sm"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setWaitOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="gift-wait-title"
              className="w-full max-w-sm border border-mist/40 bg-void p-7 text-center shadow-[0_30px_80px_-30px_rgba(139,92,246,0.7)]"
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: easeEnter }}
              onClick={(e) => e.stopPropagation()}
            >
              <p className="font-micro text-mist/80">Next card</p>
              <h2
                id="gift-wait-title"
                className="font-display mt-4 text-3xl leading-[1.02] text-ink sm:text-4xl"
              >
                Come back in {formatWait(remainingMs)}
              </h2>
              <button
                type="button"
                className="btn-solid mt-7 w-full"
                autoFocus
                onClick={() => setWaitOpen(false)}
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Shell>
  );
}
