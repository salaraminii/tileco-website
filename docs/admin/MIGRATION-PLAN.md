# TileCo product migration plan

Part 1 leaves the live public website entirely static. `data/tile-products.ts` remains the source of truth for production rendering until a later, separately approved migration.

## Planned sequence

1. Create the documented Supabase schema, storage buckets, RLS policies, and admin authorization model manually in Supabase.
2. Generate Supabase TypeScript types and replace the temporary types in `types/admin.ts` only after the schema is stable.
3. Build a private `/admin` workflow that can create and review draft products without changing public reads.
4. Import a reviewed copy of `data/tile-products.ts` into `products`, `product_images`, and related records. Preserve exact TileCo-safe image paths and leave unknown specifications `NULL`.
5. Compare the static catalogue and draft database records in a staging environment.
6. Add server-side public read functions that return only `published` records.
7. Switch one isolated public product view to the database behind a controlled rollout and verify English/Swedish routes, filters, SEO, image fallback, and performance.
8. Migrate remaining product reads only after equivalence is confirmed.
9. Retain a rollback path to the static data until the database-backed catalogue is stable.

## Non-negotiable safeguards

- Do not delete `data/tile-products.ts` during migration.
- Do not infer or manufacture technical specifications.
- Do not upload private catalogue/source material into public storage.
- Do not expose internal sourcing information through products, public policies, metadata, images, or API responses.
- Do not turn on public writes to any table or bucket.

## Part 1 status

No import, storage upload, Supabase query, route change, or public data migration has been performed.
