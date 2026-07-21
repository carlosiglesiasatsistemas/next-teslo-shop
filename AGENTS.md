# Repository Guidelines

## Project Structure & Module Organization
- `src/app/` contains the Next.js App Router pages, layouts, and route handlers. Route groups like `src/app/(shop)/` keep storefront flows organized.
- `src/components/` holds reusable UI pieces, usually grouped by feature such as `product/`, `products/`, and `ui/`.
- `src/actions/` contains server actions and data-access logic for auth, products, orders, users, and addresses.
- `src/store/` contains Zustand state stores; `src/utils/` and `src/lib/` hold shared helpers and the Prisma client.
- `prisma/schema.prisma` defines the database schema and `prisma/migrations/` stores migration history.
- Static assets live in `public/`, including product images under `public/products/`.

## Build, Test, and Development Commands
- `npm run dev` starts the app locally on the Next.js dev server.
- `npm run dev:turbo` runs the same app with Turbopack.
- `npm run build` creates a production build.
- `npm run start` serves the production build.
- `npm run lint` runs Next.js ESLint checks.
- `npm run seed` loads the database seed via `src/seed/seed-database.ts`.
- Typical local setup also uses `docker compose up -d` for PostgreSQL and `npx prisma migrate dev` for schema migrations.

## Coding Style & Naming Conventions
- The project uses TypeScript, `strict` mode, and path aliases via `@/*` for `src/*`.
- Follow the existing style: single quotes, semicolons omitted, and PascalCase for React components (`ProductGridItem.tsx`).
- Use descriptive camelCase for functions, variables, and hooks; keep route files aligned with Next.js conventions (`page.tsx`, `layout.tsx`, `route.ts`).
- ESLint is configured with `next/core-web-vitals`; fix lint issues before opening a PR.

## Testing Guidelines
- There is no dedicated test runner configured in `package.json` yet.
- Use `npm run lint` plus focused manual checks for auth, cart, checkout, admin, and product flows.
- If you add tests, prefer colocated names such as `component.test.tsx` or `route.test.ts`.

## Commit & Pull Request Guidelines
- No local Git history was available in this workspace, so there is no verified commit-message convention to mirror.
- Use short, imperative commit messages such as `fix checkout address validation` or `add product pagination`.
- Pull requests should summarize the change, list any database or env updates, and include screenshots for UI work.
- Call out Prisma migrations, seed changes, or breaking behavior clearly so reviewers can reproduce the setup.

## Security & Configuration Tips
- Copy `.env.template` to `.env` and keep secrets out of version control.
- Review `prisma/schema.prisma` and migrations together when changing data models, then re-run seed data if needed.
