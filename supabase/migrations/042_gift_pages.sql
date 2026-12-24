-- ============================================
-- Gift reveal game
-- One gift_pages row = one subdomain (<slug>.sogki.dev).
-- gift_items = the hidden prizes behind the cards.
-- All access goes through Edge Functions (service role); no anon policies.
-- ============================================

CREATE TABLE IF NOT EXISTS public.gift_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL,
  recipient_name TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  cooldown_hours NUMERIC(8, 2) NOT NULL DEFAULT 24,
  access_code TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT gift_pages_slug_format CHECK (slug ~ '^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$'),
  CONSTRAINT gift_pages_slug_reserved CHECK (
    slug NOT IN ('www', 'admin', 'api', 'mail', 'app', 'gift', 'cname', 'ftp', 'smtp', 'imap', 'pop', 'ns1', 'ns2')
  ),
  CONSTRAINT gift_pages_slug_unique UNIQUE (slug),
  CONSTRAINT gift_pages_cooldown_nonneg CHECK (cooldown_hours >= 0)
);

CREATE TABLE IF NOT EXISTS public.gift_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.gift_pages(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  revealed_at TIMESTAMPTZ,
  card_position INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT gift_items_position_nonneg CHECK (card_position IS NULL OR card_position >= 0),
  CONSTRAINT gift_items_reveal_consistent CHECK (
    (revealed_at IS NULL AND card_position IS NULL)
    OR (revealed_at IS NOT NULL AND card_position IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_gift_items_page_id ON public.gift_items (page_id, sort_order);

-- A card position can only be claimed once per page.
CREATE UNIQUE INDEX IF NOT EXISTS idx_gift_items_page_position_unique
  ON public.gift_items (page_id, card_position)
  WHERE card_position IS NOT NULL;

CREATE OR REPLACE FUNCTION public.update_gift_pages_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS gift_pages_updated_at ON public.gift_pages;
CREATE TRIGGER gift_pages_updated_at
  BEFORE UPDATE ON public.gift_pages
  FOR EACH ROW EXECUTE FUNCTION public.update_gift_pages_updated_at();

ALTER TABLE public.gift_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_items ENABLE ROW LEVEL SECURITY;
-- No anon policies: service role / Edge Functions only.

GRANT ALL ON public.gift_pages TO service_role;
GRANT ALL ON public.gift_items TO service_role;

-- --------------------------------------------
-- Atomic reveal.
-- Locks the page row so concurrent clicks cannot reveal two cards, enforces the
-- cooldown, then assigns a random unrevealed item to the clicked card position.
-- Returns jsonb: { status, ... }
--   status: revealed | cooling_down | all_revealed | position_taken |
--           invalid_position | empty | not_found
-- --------------------------------------------
CREATE OR REPLACE FUNCTION public.reveal_gift_item(p_slug TEXT, p_position INTEGER)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_page public.gift_pages%ROWTYPE;
  v_total INTEGER;
  v_unrevealed INTEGER;
  v_last TIMESTAMPTZ;
  v_next TIMESTAMPTZ;
  v_item public.gift_items%ROWTYPE;
  v_now TIMESTAMPTZ := now();
BEGIN
  SELECT * INTO v_page
  FROM public.gift_pages
  WHERE slug = lower(p_slug) AND is_active
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('status', 'not_found');
  END IF;

  SELECT count(*), count(*) FILTER (WHERE revealed_at IS NULL), max(revealed_at)
  INTO v_total, v_unrevealed, v_last
  FROM public.gift_items
  WHERE page_id = v_page.id;

  IF v_total = 0 THEN
    RETURN jsonb_build_object('status', 'empty');
  END IF;

  IF v_unrevealed = 0 THEN
    RETURN jsonb_build_object('status', 'all_revealed');
  END IF;

  IF p_position IS NULL OR p_position < 0 OR p_position >= v_total THEN
    RETURN jsonb_build_object('status', 'invalid_position');
  END IF;

  IF v_last IS NOT NULL THEN
    v_next := v_last + (v_page.cooldown_hours * INTERVAL '1 hour');
    IF v_next > v_now THEN
      RETURN jsonb_build_object('status', 'cooling_down', 'next_reveal_at', v_next);
    END IF;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.gift_items
    WHERE page_id = v_page.id AND card_position = p_position
  ) THEN
    RETURN jsonb_build_object('status', 'position_taken');
  END IF;

  SELECT * INTO v_item
  FROM public.gift_items
  WHERE page_id = v_page.id AND revealed_at IS NULL
  ORDER BY random()
  LIMIT 1
  FOR UPDATE;

  UPDATE public.gift_items
  SET revealed_at = v_now, card_position = p_position
  WHERE id = v_item.id;

  IF v_unrevealed - 1 > 0 AND v_page.cooldown_hours > 0 THEN
    v_next := v_now + (v_page.cooldown_hours * INTERVAL '1 hour');
  ELSE
    v_next := NULL;
  END IF;

  RETURN jsonb_build_object(
    'status', 'revealed',
    'item', jsonb_build_object(
      'position', p_position,
      'label', v_item.label,
      'revealed_at', v_now
    ),
    'next_reveal_at', v_next,
    'all_revealed', (v_unrevealed - 1 = 0)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.reveal_gift_item(TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reveal_gift_item(TEXT, INTEGER) TO service_role;
