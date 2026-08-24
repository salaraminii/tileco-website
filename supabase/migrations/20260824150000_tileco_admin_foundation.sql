-- TileCo Admin / CMS foundation. Apply this migration in the Supabase SQL Editor.
-- It creates no public content and does not migrate the existing static catalogue.

create extension if not exists "pgcrypto";

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  brand text not null default 'TileCo',
  collection text,
  variant text,
  category text,
  marketing_size text,
  actual_size text,
  width_cm numeric,
  length_cm numeric,
  thickness_mm numeric,
  finish text,
  body text,
  tone text,
  look text,
  applications text[] not null default '{}',
  colors text[] not null default '{}',
  face_count integer,
  sweden_priority text,
  sweden_edit boolean not null default false,
  featured boolean not null default false,
  water_absorption text,
  slip_resistance text,
  frost_resistance text,
  breaking_strength text,
  abrasion_resistance text,
  chemical_resistance text,
  stain_resistance text,
  pieces_per_box integer,
  sqm_per_box numeric,
  box_weight_kg numeric,
  boxes_per_pallet integer,
  sqm_per_pallet numeric,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  seo_title_en text,
  seo_description_en text,
  seo_title_sv text,
  seo_description_sv text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  role text not null check (role in ('card', 'primary', 'detail', 'gallery', 'sample')),
  url text,
  storage_path text,
  alt_en text,
  alt_sv text,
  sort_order integer not null default 0,
  width integer,
  height integer,
  created_at timestamptz not null default now(),
  check (url is not null or storage_path is not null)
);

create table public.product_documents (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  type text not null check (type in ('technical_sheet', 'dop', 'ce', 'test_report', 'packing', 'catalogue', 'other')),
  title text not null,
  file_url text,
  storage_path text,
  language text not null default 'neutral' check (language in ('en', 'sv', 'both', 'neutral')),
  created_at timestamptz not null default now(),
  check (file_url is not null or storage_path is not null)
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position_en text,
  position_sv text,
  email text,
  phone text,
  image_url text,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.website_settings (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique,
  company_name text,
  company_email text,
  company_phone text,
  linkedin_url text,
  instagram_url text,
  facebook_url text,
  default_meta_title text,
  default_meta_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.content_blocks (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  locale text not null check (locale in ('en', 'sv')),
  eyebrow text,
  heading text,
  body text,
  cta_label text,
  cta_url text,
  image_url text,
  updated_at timestamptz not null default now(),
  unique (key, locale)
);

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger team_members_set_updated_at before update on public.team_members for each row execute function public.set_updated_at();
create trigger website_settings_set_updated_at before update on public.website_settings for each row execute function public.set_updated_at();
create trigger content_blocks_set_updated_at before update on public.content_blocks for each row execute function public.set_updated_at();

-- Runs as the migration owner so checking this table does not recursively invoke its RLS policy.
create or replace function public.is_tileco_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid() and role in ('admin', 'editor')
  );
$$;

revoke all on function public.is_tileco_admin() from public;
grant execute on function public.is_tileco_admin() to authenticated;

alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_documents enable row level security;
alter table public.team_members enable row level security;
alter table public.website_settings enable row level security;
alter table public.content_blocks enable row level security;
alter table public.admin_users enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.products, public.product_images, public.product_documents, public.team_members, public.website_settings, public.content_blocks to anon, authenticated;
grant insert, update, delete on public.products, public.product_images, public.product_documents, public.team_members, public.website_settings, public.content_blocks to authenticated;
grant select on public.admin_users to authenticated;

create policy "Published TileCo products are public" on public.products for select to anon, authenticated using (status = 'published');
create policy "Published TileCo product images are public" on public.product_images for select to anon, authenticated using (exists (select 1 from public.products where products.id = product_images.product_id and products.status = 'published'));
create policy "Published TileCo product documents are public" on public.product_documents for select to anon, authenticated using (exists (select 1 from public.products where products.id = product_documents.product_id and products.status = 'published'));
create policy "Active TileCo team members are public" on public.team_members for select to anon, authenticated using (active = true);
create policy "TileCo website settings are public" on public.website_settings for select to anon, authenticated using (true);
create policy "TileCo content blocks are public" on public.content_blocks for select to anon, authenticated using (true);
create policy "TileCo users can read their own admin membership" on public.admin_users for select to authenticated using (auth.uid() = user_id);

create policy "TileCo admins manage products" on public.products for all to authenticated using ((select public.is_tileco_admin())) with check ((select public.is_tileco_admin()));
create policy "TileCo admins manage product images" on public.product_images for all to authenticated using ((select public.is_tileco_admin())) with check ((select public.is_tileco_admin()));
create policy "TileCo admins manage product documents" on public.product_documents for all to authenticated using ((select public.is_tileco_admin())) with check ((select public.is_tileco_admin()));
create policy "TileCo admins manage team members" on public.team_members for all to authenticated using ((select public.is_tileco_admin())) with check ((select public.is_tileco_admin()));
create policy "TileCo admins manage website settings" on public.website_settings for all to authenticated using ((select public.is_tileco_admin())) with check ((select public.is_tileco_admin()));
create policy "TileCo admins manage content blocks" on public.content_blocks for all to authenticated using ((select public.is_tileco_admin())) with check ((select public.is_tileco_admin()));

-- Buckets and objects remain private. Future delivery requires signed URLs or an explicit public policy.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', false), ('documents', 'documents', false), ('team-images', 'team-images', false)
on conflict (id) do nothing;

create policy "TileCo admins manage private storage"
on storage.objects for all to authenticated
using (bucket_id in ('product-images', 'documents', 'team-images') and (select public.is_tileco_admin()))
with check (bucket_id in ('product-images', 'documents', 'team-images') and (select public.is_tileco_admin()));
