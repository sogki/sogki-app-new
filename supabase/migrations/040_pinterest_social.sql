INSERT INTO public.social_links (platform, url, handle, description, sort_order)
VALUES (
  'pinterest',
  'https://uk.pinterest.com/sogkii/',
  '@sogkii',
  'Pins, boards, and visual references',
  2
)
ON CONFLICT (platform) DO UPDATE SET
  url = EXCLUDED.url,
  handle = EXCLUDED.handle,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  updated_at = now();
