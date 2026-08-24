# Set up TileCo Admin in Supabase

This creates the database foundation and the first private administrator. It does not move the public TileCo site away from static product data.

## Apply the database migration

1. Open the TileCo project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Select **SQL Editor**, then **New query**.
3. Copy the full contents of `supabase/migrations/20260824150000_tileco_admin_foundation.sql` into the editor and select **Run**.
4. In **Table Editor**, confirm `products`, `product_images`, `product_documents`, `team_members`, `website_settings`, `content_blocks`, and `admin_users` appear.

The migration enables Row Level Security, creates no product records, and publishes no data.

## Confirm private storage buckets

The migration creates `product-images`, `documents`, and `team-images`. Open **Storage** and confirm that each bucket is private. Do not upload current website images as part of this setup.

## Create the first administrator

1. Open **Authentication** → **Users**.
2. Choose **Add user** and create the email/password you will use for TileCo Admin. Confirm the email if your project settings require it.
3. Copy the new user UUID.
4. In **SQL Editor**, run this query after replacing only `PASTE-USER-UUID-HERE`:

```sql
insert into public.admin_users (user_id, role)
values ('PASTE-USER-UUID-HERE', 'admin');
```

Do not enter an email in this query. The UUID connects the authentication account to its TileCo Admin membership.

## Sign in

1. Confirm Vercel has `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY` for production.
2. Redeploy only if those values were added after the previous deployment.
3. Visit `https://your-domain.com/admin/login` and sign in.

If sign-in returns to the login page, confirm the same account UUID exists in `public.admin_users` with role `admin` or `editor`.

## Security notes

- The publishable key signs users in and is protected by Row Level Security.
- `SUPABASE_SECRET_KEY` is server-only: never use a `NEXT_PUBLIC_` name for it or paste it into SQL.
- `admin_users` has no public list; users can read only their own membership.
- Product, media, team, and settings editing are intentionally not built yet.
