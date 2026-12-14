-- Tone down brochure/AI voice on public site content

UPDATE public.site_content
SET value = '"I''m Jay. Online I''m Sogki. I write code and design interfaces, usually for projects I actually want to use."'::jsonb,
    updated_at = now()
WHERE key = 'about.bio_1';

UPDATE public.site_content
SET value = '"Grew up on games, collecting cards, messing around on the internet. So that''s what I build for. I care if the UI has taste and if people reopen the thing."'::jsonb,
    updated_at = now()
WHERE key = 'about.bio_2';

UPDATE public.site_content
SET value = '"ARCPedia and Binderly are the main ones right now. RankTheGlobe was too, until funding died. Same itch every time: build the tool so nobody lives in a spreadsheet."'::jsonb,
    updated_at = now()
WHERE key = 'about.bio_3';

UPDATE public.site_content
SET value = '"Engineer and designer. Collectors, gamers, weird little communities. That''s my lane."'::jsonb,
    updated_at = now()
WHERE key = 'hero.subtitle';

UPDATE public.site_content
SET value = '"What I do"'::jsonb,
    updated_at = now()
WHERE key = 'features.section_title';

UPDATE public.site_content
SET value = '"Drop a note here if you want. I usually reply in a day or two."'::jsonb,
    updated_at = now()
WHERE key = 'contact.description';

UPDATE public.site_content
SET value = '"Products, platforms, client work. Built end to end."'::jsonb,
    updated_at = now()
WHERE key = 'projects.section_description';

UPDATE public.footer_config
SET value = '"Engineer and designer. Collectors, gamers, weird little communities. That''s my lane."'::jsonb,
    updated_at = now()
WHERE key = 'tagline';
