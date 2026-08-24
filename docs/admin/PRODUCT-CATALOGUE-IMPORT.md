# Import the existing TileCo catalogue

This is an admin-only data import. It does not change the public website, which continues to use its existing static product catalogue.

## Before you begin

- The TileCo Admin Part 2 database migration must already be applied.
- Keep the generated `supabase/seed-products.sql` file together with this project.
- Do not place Supabase keys in this file or in the SQL Editor.

## Run the import in Supabase

1. Open the TileCo project in the Supabase Dashboard.
2. Open **SQL Editor** and select **New query**.
3. Copy the complete contents of `supabase/seed-products.sql` into the editor.
4. Select **Run**.
5. Open `/admin/products` and confirm the catalogue is listed.

The import is safe to rerun. Products are matched by their TileCo slug, so an existing matching product is left unchanged. Images are inserted only when the same product, role, and local-public URL do not already exist. It does not delete products, image rows, or files in Supabase Storage.

## Regenerate the SQL after a deliberate static-catalogue change

Run this from the project folder:

```powershell
node scripts/generate-supabase-product-seed.cjs
```

This validates the expected 49 products and every referenced local product image before recreating `supabase/seed-products.sql`.
