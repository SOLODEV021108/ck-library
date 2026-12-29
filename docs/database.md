# Database

The initial migration is `supabase/migrations/202612290001_initial_schema.sql`. It separates works from editions and stores authors, publishers, nested subjects, provider provenance, and availability links. It also creates account roles, personal library/progress/bookmark/note/collection tables, provider configuration and health tables, and an administrative audit table.

Row Level Security is enabled throughout. Public users can read catalogue data. Authenticated users can read and write only their own personal data. Admin provider configuration and audit reads are protected by the `is_admin()` database function. Role assignment is intentionally absent from client-facing policies; bootstrap administrators through a trusted Supabase session.

The current frontend uses provider APIs directly for discovery and local storage for saved books. The database schema is ready for persistent ingestion and synced library data, but those application flows are not wired yet.
