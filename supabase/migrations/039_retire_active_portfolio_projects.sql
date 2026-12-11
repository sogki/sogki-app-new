-- Demote archive projects from featured / active surfaces, and mark offline where needed.
-- Sentinel stays supporting / not featured (private tool — not a public portfolio push).

UPDATE public.projects
SET
  featured = false,
  tier = 'supporting',
  updated_at = now()
WHERE
  slug IN (
    'ranktheglobe',
    'blxr',
    'tiktok-live-api',
    'sentinel',
    'profiles-after-dark',
    'marlow-marketing'
  )
  OR lower(title) LIKE '%stray kids%'
  OR lower(title) IN (
    'blxr',
    'ranktheglobe',
    'sentinel',
    'tiktok live api',
    'profiles after dark',
    'marlow marketing'
  );

-- Unmaintained / offline public work
UPDATE public.projects
SET
  status = 'offline',
  featured = false,
  tier = 'supporting',
  updated_at = now()
WHERE
  slug IN ('blxr', 'tiktok-live-api', 'marlow-marketing')
  OR lower(title) LIKE '%stray kids%'
  OR lower(title) IN ('blxr', 'tiktok live api', 'marlow marketing');
