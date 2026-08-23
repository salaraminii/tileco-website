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
