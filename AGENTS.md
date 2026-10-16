# Project notes

Mussy beat store. This project is deployed on **Vercel** (framework preset
`tanstack-start`, built with Nitro) and stores data in **Turso** (libSQL) via
Drizzle ORM, all server-side.

## Git

Avoid rewriting published git history — force pushing, or rebasing / amending /
squashing commits that are already pushed to `main`.

## Conventions

- Keep all database access inside TanStack Start server functions
  (`createServerFn`); never import the Turso client from client code.
- The admin session is a signed, HTTP-only cookie; secrets live only in env vars.
- No payment or file delivery logic here — everything goes through Payhip.
