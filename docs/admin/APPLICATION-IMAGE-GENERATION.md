# Application image generation pipeline

The TileCo application-image pipeline is server-only. Its default provider is free, local ComfyUI using an exact SKU material reference from the ignored `docs/image-generation/priority-a/manifest.json`. It uploads only approved generated inspiration images to the private `product-images` Supabase Storage bucket.

See `docs/admin/LOCAL-FREE-IMAGE-GENERATION.md` for the owner setup guide.

## Prepare the database first

Review and manually apply `supabase/migrations/20260825_add_product_application_images.sql` in the Supabase SQL Editor before the first execution. It adds `application_1` and `application_2` image roles and non-sensitive generation metadata. It does not delete content, change RLS, or make Storage public.

## Commands

Planning is the default and makes no provider, Supabase Storage, or database calls:

```bash
pnpm generate:applications -- --sku raphael-cream --dry-run
pnpm generate:applications -- --family raphael
pnpm generate:applications -- --all-ready
```

Only after visual approval, run the first approved test SKU:

```bash
pnpm generate:applications -- --sku raphael-cream --execute
```

The service reads only `generationReady: true` SKUs from the internal manifest. It provides two deterministic requests for each SKU, uploads them to `applications/{family_key}/{slug}/`, and records `application_1` / `application_2` with `source_type = generated`.

Existing application roles are skipped by default. `--force` is accepted only together with `--execute` and intentionally regenerates the deterministic target paths. Any Storage upload whose database record fails is reported as an orphaned path for explicit manual review; the command does not delete unrelated files.
