create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- First account created becomes the owner/admin
create or replace function public.assign_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end;
$$;
create trigger on_auth_user_created_admin after insert on auth.users
for each row execute function public.assign_first_admin();

create table public.catalog_models (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(10,2) not null default 0,
  material text not null default '',
  dimensions text not null default '',
  print_time text not null default '',
  colors text not null default '',
  category text not null default '',
  images text[] not null default '{}',
  available boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.catalog_models to anon;
grant select, insert, update, delete on public.catalog_models to authenticated;
grant all on public.catalog_models to service_role;
alter table public.catalog_models enable row level security;
create policy "Anyone reads catalog" on public.catalog_models for select to anon, authenticated using (true);
create policy "Admins insert" on public.catalog_models for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update" on public.catalog_models for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete" on public.catalog_models for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;
create trigger catalog_touch before update on public.catalog_models for each row execute function public.touch_updated_at();

insert into public.catalog_models (name, description, price, material, dimensions, print_time, colors, category, sort_order) values
('Maceta geométrica', 'Maceta de diseño facetado ideal para suculentas.', 180, 'PLA', '10 × 10 × 9 cm', '6 h', 'Blanco, negro, verde', 'Hogar', 1),
('Soporte para celular', 'Soporte de escritorio con ángulo cómodo para ver videos o videollamadas.', 120, 'PETG', '8 × 7 × 10 cm', '3 h', 'Negro, gris, azul', 'Accesorios', 2),
('Llavero personalizado', 'Llavero con nombre o logo de tu negocio.', 45, 'PLA', '5 × 3 cm', '30 min', 'Varios colores', 'Personalizados', 3);