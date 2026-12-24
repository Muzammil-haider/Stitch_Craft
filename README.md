# StitchCraft

Next.js B2B catalog and project enquiry site. Product descriptions and specifications are demo content.

## Local setup

1. Copy `.env.example` to `.env` and set a random `SESSION_SECRET` (32+ characters). The checked-out local workspace already has a generated secret.
2. Run `npm install`, `npm run db:generate`, `npm run db:init`, and `npm run db:seed`.
3. Create an admin with `ADMIN_EMAIL=...` and `ADMIN_PASSWORD=...` set in the shell, then run `npm run admin:create`. Use a unique password of at least 14 characters. The admin account already created for this workspace has its generated first-use password in the ignored `storage/initial-admin-credentials.txt` file. Save it privately and remove that file.
4. Run `npm run dev` and open `http://localhost:3000`. Admin: `http://localhost:3000/admin`.

The SQLite database is `prisma/dev.db`; private artwork and backups are under `storage/`; public uploaded images are under `public/uploads/`. Configure SMTP with the `SMTP_*` and `QUOTE_TO_EMAIL` variables for quote email alerts. Enquiries are saved even without SMTP.

## Operations

- `npm run db:backup` creates a consistent SQLite snapshot and media copy under `storage/backups/`.
- The admin page can create and restore verified backups. Restore makes a safety backup first and requires typed confirmation.
- `npm run build`, `npm run lint`, and `npm run test:e2e` check production output, lint, and browser workflows.
- Docker: configure `.env`, then `docker compose up --build`. The separate backup service runs daily.

No real business history, certifications, client counts, prices, reviews or delivery promises are asserted by the seeded content.
