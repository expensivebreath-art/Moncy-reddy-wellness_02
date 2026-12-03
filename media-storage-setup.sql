-- Run once in the existing Supabase SQL Editor. No existing rows or files are changed.
-- Matches this site's existing intentionally shared, no-login data model.
-- Uploaded files are publicly readable. Use authenticated storage before keeping private files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('moncy-media', 'moncy-media', true, 26214400,
  array['image/jpeg','image/png','image/webp','image/gif','image/heic','image/heif',
        'video/mp4','video/webm','video/quicktime','video/ogg'])
on conflict (id) do nothing;

drop policy if exists "Moncy gallery uploads" on storage.objects;
create policy "Moncy gallery uploads" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'moncy-media');
-- No update or delete permission: existing uploaded files cannot be overwritten by visitors.
