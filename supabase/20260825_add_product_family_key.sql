-- Safe additive migration. Review and run manually in the Supabase SQL Editor.
begin;
alter table public.products add column if not exists family_key text null;
create index if not exists products_family_key_idx on public.products (family_key);
commit;
