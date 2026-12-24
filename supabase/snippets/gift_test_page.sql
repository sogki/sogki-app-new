-- Test gift page for trying the reveal game locally.
-- Run in the Supabase SQL editor (safe to re-run: it resets the page every time).
--
-- Open:  http://localhost:5174/?gift=test&k=test123   (use your dev server's port)
-- Later: https://test.sogki.dev/?k=test123
--
-- cooldown_hours = 0 means every card can be opened straight away, so you can test freely.
-- Change it in Admin > Gifts > Test whenever you want to try the countdown (e.g. 0.01 = ~36 seconds).

WITH page AS (
  INSERT INTO public.gift_pages (slug, recipient_name, title, message, cooldown_hours, access_code, is_active)
  VALUES (
    'test',
    'Test',
    'Merry Christmas (test)',
    'This is a test page. Open a card to see how it works.',
    0,
    'test123',
    true
  )
  ON CONFLICT (slug) DO UPDATE SET
    recipient_name = EXCLUDED.recipient_name,
    title = EXCLUDED.title,
    message = EXCLUDED.message,
    cooldown_hours = EXCLUDED.cooldown_hours,
    access_code = EXCLUDED.access_code,
    is_active = true
  RETURNING id
),
cleared AS (
  DELETE FROM public.gift_items WHERE page_id IN (SELECT id FROM page)
)
INSERT INTO public.gift_items (page_id, label, sort_order)
SELECT page.id, item.label, item.ord
FROM page,
  (VALUES
    ('Pizza night', 0),
    ('Movie tickets', 1),
    ('Handmade candle', 2),
    ('Hot chocolate kit', 3),
    ('A good book', 4),
    ('Spa day', 5)
  ) AS item(label, ord);
