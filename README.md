# TileCo

## Local development

```bash
pnpm install
pnpm dev
```

## Inquiry email setup

1. Create a `.env.local` file in the project root.
2. Add the following values:

   ```env
   RESEND_API_KEY=...
   INQUIRY_TO_EMAIL=...
   INQUIRY_FROM_EMAIL=...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. Run `pnpm dev`. Run `pnpm build` before deployment when the local environment permits it.

`INQUIRY_FROM_EMAIL` must use a sender address or domain accepted by Resend before real messages can be delivered.

## TileCo Admin / Supabase

Part 1 provides a secure foundation only. The public site still reads its existing static data and no `/admin` dashboard has been created.

Add these values to `.env.local` when a Supabase project is ready:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SECRET_KEY=...
```

The Supabase secret key is server-only and must never be exposed through a `NEXT_PUBLIC_` variable or client component. The browser and server session clients use the publishable key; the maintenance-only secret-key client is isolated in `lib/supabase/service.ts`.

Before Admin Part 2, create a Supabase project, apply the schema and RLS design in `docs/admin/DATABASE-SCHEMA.md`, configure the three storage buckets, and decide which authenticated accounts may administer TileCo. The planned static-to-database rollout is documented in `docs/admin/MIGRATION-PLAN.md`.
