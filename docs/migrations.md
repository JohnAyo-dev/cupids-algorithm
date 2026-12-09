# Database migrations

- All schema changes live in `supabase/migrations/` as numbered SQL files, e.g. `0001_init.sql`.
- Each file is append-only once merged. To change something, add a new file.
- Every migration must be tested against a development database before merge.
- Every table that holds user data gets row-level security enabled in the same migration that creates it.
- Production changes go through the deployment pipeline only. No manual edits in the Supabase dashboard.

Local-first (IndexedDB) schema is versioned separately, in `src/lib/storage.ts`. Bump `DB_VERSION` for every change and write an upgrade function for each bump.
