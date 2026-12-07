drop policy if exists "Anyone views published catalog images" on storage.objects;
drop policy if exists "Anyone reads catalog" on public.catalog_models;
create policy "Anyone reads available catalog" on public.catalog_models for select to anon, authenticated using (available);
create policy "Admins read all catalog" on public.catalog_models for select to authenticated using (public.has_role(auth.uid(), 'admin'));