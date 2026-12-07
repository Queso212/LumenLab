drop policy if exists "Anyone views catalog images" on storage.objects;
create policy "Anyone views published catalog images" on storage.objects for select to anon, authenticated
using (bucket_id = 'catalog' and exists (select 1 from public.catalog_models m where m.available and storage.objects.name = any(m.images)));
create policy "Admins view catalog images" on storage.objects for select to authenticated
using (bucket_id = 'catalog' and public.has_role(auth.uid(), 'admin'));