-- ============================================
-- Gift reveal mode
--   cooldown: open every card, one per cooldown window (original behaviour)
--   single:   open ONE card; the rest lock for good
-- ============================================

ALTER TABLE public.gift_pages
  ADD COLUMN IF NOT EXISTS reveal_mode TEXT NOT NULL DEFAULT 'cooldown';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'gift_pages_reveal_mode_valid'
  ) THEN
    ALTER TABLE public.gift_pages
      ADD CONSTRAINT gift_pages_reveal_mode_valid CHECK (reveal_mode IN ('cooldown', 'single'));
  END IF;
END $$;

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
  v_single BOOLEAN;
BEGIN
  SELECT * INTO v_page
  FROM public.gift_pages
  WHERE slug = lower(p_slug) AND is_active
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('status', 'not_found');
  END IF;

  v_single := v_page.reveal_mode = 'single';

  SELECT count(*), count(*) FILTER (WHERE revealed_at IS NULL), max(revealed_at)
  INTO v_total, v_unrevealed, v_last
  FROM public.gift_items
  WHERE page_id = v_page.id;

  IF v_total = 0 THEN
    RETURN jsonb_build_object('status', 'empty');
  END IF;

  IF v_unrevealed = 0 OR (v_single AND v_unrevealed < v_total) THEN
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

  IF NOT v_single AND v_unrevealed - 1 > 0 AND v_page.cooldown_hours > 0 THEN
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
    'all_revealed', (v_single OR v_unrevealed - 1 = 0)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.reveal_gift_item(TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reveal_gift_item(TEXT, INTEGER) TO service_role;
