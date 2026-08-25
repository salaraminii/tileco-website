-- Safe additive support for generated TileCo application inspiration images.
-- Review and apply manually in Supabase SQL Editor. This migration performs no data deletion.
begin;

alter table public.product_images
  add column if not exists source_type text,
  add column if not exists application_type text,
  add column if not exists generation_model text,
  add column if not exists reference_sku text;

alter table public.product_images
  drop constraint if exists product_images_role_check;

alter table public.product_images
  add constraint product_images_role_check
  check (role in ('card', 'primary', 'detail', 'gallery', 'sample', 'application_1', 'application_2'));

alter table public.product_images
  drop constraint if exists product_images_source_type_check;

alter table public.product_images
  add constraint product_images_source_type_check
  check (source_type is null or source_type in ('verified_sku', 'verified_family', 'generated', 'inspiration'));

create unique index if not exists product_images_application_role_unique
  on public.product_images (product_id, role)
  where role in ('application_1', 'application_2');

commit;
