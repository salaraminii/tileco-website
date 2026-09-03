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

Parts 1–2 provide a secure foundation and a minimal protected sign-in shell. The public site still reads its existing static data; no product editing dashboard has been created.

Add these values to `.env.local` when a Supabase project is ready:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SECRET_KEY=...
```

The Supabase secret key is server-only and must never be exposed through a `NEXT_PUBLIC_` variable or client component. The browser and server session clients use the publishable key; the maintenance-only secret-key client is isolated in `lib/supabase/service.ts`.

To activate the private sign-in shell, follow the exact [Supabase setup guide](docs/admin/SUPABASE-SETUP.md). The planned static-to-database rollout is documented in `docs/admin/MIGRATION-PLAN.md`.
