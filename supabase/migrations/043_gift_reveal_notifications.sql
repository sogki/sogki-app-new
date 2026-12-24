-- Email me when someone opens a gift card.
ALTER TABLE public.gift_pages
  ADD COLUMN IF NOT EXISTS notify_on_reveal BOOLEAN NOT NULL DEFAULT true;

INSERT INTO public.keys (key, value, is_public, description) VALUES
  ('GIFT_NOTIFY_EMAIL_TO', 'soggymousepad@gmail.com', false, 'Inbox for gift reveal notifications (falls back to SITE_CONTACT_EMAIL_TO / ADMIN_EMAIL_TO)')
ON CONFLICT (key) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = now();
