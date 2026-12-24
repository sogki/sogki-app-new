import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, ExternalLink, RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import { adminApi, type GiftItem, type GiftPageDetail, type GiftRevealMode } from '../../lib/adminApi';
import { buildGiftLink, GIFT_BASE_DOMAIN, GIFT_RESERVED_SLUGS } from '../../lib/giftHost';
import { useAdminToast } from '../../context/AdminToastContext';
import AdminPageLayout from './AdminPageLayout';
import AdminButton from '../../components/admin/AdminButton';
import AdminCard from '../../components/admin/AdminCard';
import {
  AdminCheckbox,
  AdminInput,
  AdminLabel,
  AdminSelect,
  AdminTextarea,
} from '../../components/admin/AdminField';

function slugifyName(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63);
}

function sanitizeSlugInput(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 63);
}

function generateAccessCode(length = 8): string {
  // No 0/O/1/l/I so it's easy to read out loud.
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

function parseItems(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString();
}

export default function AdminGiftEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { toast, confirm } = useAdminToast();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pageId, setPageId] = useState<string | undefined>(isNew ? undefined : id);
  const [recipientName, setRecipientName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [cooldownHours, setCooldownHours] = useState('24');
  const [accessCode, setAccessCode] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [notifyOnReveal, setNotifyOnReveal] = useState(true);
  const [revealMode, setRevealMode] = useState<GiftRevealMode>('cooldown');
  const [itemsText, setItemsText] = useState('');
  const [savedItems, setSavedItems] = useState<GiftItem[]>([]);

  const applyPage = (page: GiftPageDetail) => {
    setPageId(page.id);
    setRecipientName(page.recipient_name);
    setSlug(page.slug);
    setSlugTouched(true);
    setTitle(page.title);
    setMessage(page.message);
    setCooldownHours(String(Number(page.cooldown_hours)));
    setAccessCode(page.access_code ?? '');
    setIsActive(page.is_active);
    setNotifyOnReveal(page.notify_on_reveal !== false);
    setRevealMode(page.reveal_mode === 'single' ? 'single' : 'cooldown');
    setItemsText(page.items.map((i) => i.label).join('\n'));
    setSavedItems(page.items);
  };

  useEffect(() => {
    if (isNew || !id) return;
    setLoading(true);
    adminApi
      .giftPage(id)
      .then(applyPage)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  useEffect(() => {
    if (!slugTouched) setSlug(slugifyName(recipientName));
  }, [recipientName, slugTouched]);

  const items = useMemo(() => parseItems(itemsText), [itemsText]);
  const slugReserved = GIFT_RESERVED_SLUGS.has(slug);
  const shareLink = slug ? buildGiftLink(slug, accessCode) : '';

  const revealLog = useMemo(
    () =>
      savedItems
        .filter((i) => i.revealed_at)
        .sort((a, b) => new Date(a.revealed_at!).getTime() - new Date(b.revealed_at!).getTime()),
    [savedItems]
  );

  const canSave = Boolean(recipientName.trim() && slug && !slugReserved);

  const handleSave = async () => {
    const hours = Number(cooldownHours);
    if (!Number.isFinite(hours) || hours < 0) {
      toast.error('Cooldown must be 0 or more hours.');
      return;
    }
    setSaving(true);
    try {
      const data = {
        slug,
        recipient_name: recipientName.trim(),
        title: title.trim(),
        message: message.trim(),
        cooldown_hours: hours,
        access_code: accessCode.trim() || null,
        is_active: isActive,
        notify_on_reveal: notifyOnReveal,
        reveal_mode: revealMode,
        items,
      };
      if (!pageId) {
        const created = await adminApi.createGiftPage(data);
        toast.success('Gift page created. It is live now.');
        navigate(`/admin/gifts/${created.id}`, { replace: true });
      } else {
        const updated = await adminApi.updateGiftPage(pageId, data);
        applyPage(updated);
        toast.success('Gift page saved.');
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!pageId) return;
    const ok = await confirm({
      title: 'Delete this gift page?',
      description: `${slug}.${GIFT_BASE_DOMAIN} will stop working immediately. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.deleteGiftPage(pageId);
      toast.success('Gift page deleted.');
      navigate('/admin/gifts');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  const handleReset = async () => {
    if (!pageId) return;
    const ok = await confirm({
      title: 'Reset all reveals?',
      description: 'Every card goes back to face-down and the cooldown starts over.',
      confirmLabel: 'Reset',
      danger: true,
    });
    if (!ok) return;
    try {
      const updated = await adminApi.resetGiftPage(pageId);
      setSavedItems(updated.items);
      toast.success('Reveals reset.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to reset');
    }
  };

  const copyLink = async () => {
    if (!shareLink) return;
    try {
      await navigator.clipboard.writeText(shareLink);
      toast.success('Link copied.');
    } catch {
      toast.error('Failed to copy link.');
    }
  };

  return (
    <AdminPageLayout
      title={isNew ? 'New Gift Page' : 'Edit Gift Page'}
      titleJp="贈り物"
      description="Saving makes the subdomain live straight away. Items are hidden from the recipient until they flip a card."
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/gifts">
            <AdminButton variant="secondary">
              <ArrowLeft size={14} />
              Back
            </AdminButton>
          </Link>
          {pageId ? (
            <AdminButton variant="danger" onClick={() => void handleDelete()}>
              <Trash2 size={14} />
              Delete
            </AdminButton>
          ) : null}
          <AdminButton variant="primary" disabled={saving || !canSave} onClick={() => void handleSave()}>
            {saving ? 'Saving…' : 'Save'}
          </AdminButton>
        </div>
      }
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-6">
          <AdminCard title="Page">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <AdminLabel htmlFor="gift-recipient">Recipient name</AdminLabel>
                <AdminInput
                  id="gift-recipient"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Sofia"
                />
              </div>
              <div>
                <AdminLabel htmlFor="gift-slug">Subdomain</AdminLabel>
                <div className="flex items-center gap-2">
                  <AdminInput
                    id="gift-slug"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(sanitizeSlugInput(e.target.value));
                    }}
                    placeholder="sofia"
                  />
                  <span className="shrink-0 text-sm text-white/45">.{GIFT_BASE_DOMAIN}</span>
                </div>
                {slugReserved ? (
                  <p className="mt-1.5 text-xs text-rose-200">"{slug}" is reserved. Pick another name.</p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <AdminLabel htmlFor="gift-title">Headline</AdminLabel>
                <AdminInput
                  id="gift-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Merry Christmas, Sofia"
                />
              </div>
              <div className="sm:col-span-2">
                <AdminLabel htmlFor="gift-message">Message</AdminLabel>
                <AdminTextarea
                  id="gift-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Pick a card. You get one every day."
                />
              </div>
            </div>
          </AdminCard>

          <AdminCard title="Items">
            <AdminLabel htmlFor="gift-items">One item per line ({items.length} cards)</AdminLabel>
            <AdminTextarea
              id="gift-items"
              rows={10}
              value={itemsText}
              onChange={(e) => setItemsText(e.target.value)}
              placeholder={'Pizza night\nMovie tickets\nHandmade candle'}
              className="font-mono"
            />
            <p className="mt-2 text-xs text-white/50">
              Each item becomes one face-down card. When you edit the list, items with unchanged text keep their
              reveal state. Removed items disappear and new ones are added face-down. Renaming an item that was
              already revealed makes it a new, unrevealed item.
            </p>
          </AdminCard>
        </div>

        <div className="space-y-6">
          <AdminCard title="Rules & access">
            <div className="space-y-4">
              <div>
                <AdminLabel htmlFor="gift-mode">How many cards can they open?</AdminLabel>
                <AdminSelect
                  id="gift-mode"
                  value={revealMode}
                  onChange={(e) => setRevealMode(e.target.value as GiftRevealMode)}
                >
                  <option value="cooldown">All of them, one at a time</option>
                  <option value="single">Only one (the rest lock)</option>
                </AdminSelect>
                <p className="mt-1.5 text-xs text-white/50">
                  {revealMode === 'single'
                    ? 'They pick one card. The others lock and show greyed out, so they can see what they missed.'
                    : 'They open every card eventually, waiting the hours below between each one.'}
                </p>
              </div>
              {revealMode === 'cooldown' ? (
                <div>
                  <AdminLabel htmlFor="gift-cooldown">Hours between reveals</AdminLabel>
                  <AdminInput
                    id="gift-cooldown"
                    type="number"
                    min={0}
                    step="0.5"
                    value={cooldownHours}
                    onChange={(e) => setCooldownHours(e.target.value)}
                  />
                  <p className="mt-1.5 text-xs text-white/50">
                    24 = one a day. 0 lets them reveal everything at once.
                  </p>
                </div>
              ) : null}
              <div>
                <AdminLabel htmlFor="gift-code">Access code</AdminLabel>
                <div className="flex gap-2">
                  <AdminInput
                    id="gift-code"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value.replace(/\s/g, ''))}
                    placeholder="Leave empty for an open page"
                    autoComplete="off"
                  />
                  <AdminButton onClick={() => setAccessCode(generateAccessCode())} title="Generate a code">
                    <Shuffle size={14} />
                    Generate
                  </AdminButton>
                </div>
                <p className="mt-1.5 text-xs text-white/50">
                  Without a code, anyone who guesses the subdomain can use up a reveal.
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <AdminCheckbox
                  label="Active (page is reachable)"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <AdminCheckbox
                  label="Email me when they open a card"
                  checked={notifyOnReveal}
                  onChange={(e) => setNotifyOnReveal(e.target.checked)}
                />
              </div>
            </div>
          </AdminCard>

          <AdminCard title="Share link">
            {shareLink ? (
              <div className="space-y-3">
                <code className="block break-all border border-mist/30 bg-panel px-3 py-2 text-xs text-mist">
                  {shareLink}
                </code>
                <div className="flex flex-wrap gap-2">
                  <AdminButton size="sm" onClick={() => void copyLink()}>
                    <Copy size={14} />
                    Copy link
                  </AdminButton>
                  <a href={shareLink} target="_blank" rel="noopener noreferrer">
                    <AdminButton size="sm" variant="ghost">
                      <ExternalLink size={14} />
                      Open
                    </AdminButton>
                  </a>
                </div>
                {!pageId ? <p className="text-xs text-white/50">Goes live once you save.</p> : null}
              </div>
            ) : (
              <p className="text-sm text-white/50">Enter a name to get a link.</p>
            )}
          </AdminCard>

          {pageId ? (
            <AdminCard
              title={`Reveal log (${revealLog.length}/${savedItems.length})`}
              actions={
                <AdminButton
                  size="sm"
                  variant="danger"
                  disabled={!revealLog.length}
                  onClick={() => void handleReset()}
                >
                  <RotateCcw size={14} />
                  Reset
                </AdminButton>
              }
            >
              {revealLog.length ? (
                <ol className="space-y-2">
                  {revealLog.map((item) => (
                    <li key={item.id} className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate text-ink">{item.label}</span>
                      <span className="shrink-0 text-xs text-white/50">
                        card {Number(item.card_position) + 1} · {formatDateTime(item.revealed_at!)}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-white/50">Nothing revealed yet.</p>
              )}
            </AdminCard>
          ) : null}
        </div>
      </div>
    </AdminPageLayout>
  );
}
