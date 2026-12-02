# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

FolcStore: a marketplace for regional handicrafts, built as a team university project (code, docs and commit messages are in Brazilian Portuguese; keep new identifiers and UI text in Portuguese). This repo is the Next.js 16 / React 19 frontend (App Router, Chakra UI v3, Zustand, Axios). The Express backend lives in the sibling repo `../folcstore-backend`, and some commands here depend on it being there.

## Commands

```bash
npm run dev                    # Next dev server on :3000
npm run build                  # production build (also the type check)
npx eslint .                   # lint (no npm script for it)
npm run test:recommendations   # node:test unit tests (tests/recommendation.test.mjs)
node --experimental-strip-types --test tests/cadastro.test.mjs   # other unit test file, not wired to a script
npm run test:e2e               # Playwright; needs Chrome installed and ../folcstore-backend with deps
npx playwright test tests/compra.spec.ts -g "<test name>"         # single e2e test
npm run test:plano             # Plano de Testes E2 (TC01–TC17) against Express + base-db.json data
npm run test:plano -- -g "TC07"                                  # single plan case
```

Chrome isn't installed on this machine. Use the git-ignored local overrides, which point at the cached Playwright Chromium: `npx playwright test -c playwright.local.config.ts` and `-c playwright.plano.local.config.ts`.

Unit tests import `.ts` sources straight from `src/` through Node's type stripping, so the code they cover (`src/services/recommendationService.ts`, `cadastroValidation.ts`) must not use path aliases or TS-only syntax that cannot be stripped.

The E2E setup (`playwright.config.ts`) starts its own servers: it runs `../folcstore-backend/tests/iniciar-e2e.mjs`, which builds a throwaway SQLite DB with seed data and starts the API on :3103. It then starts Next on :3100 with `NEXT_PUBLIC_BACKEND_URL` pointing at that API. It never reuses servers that are already running.

The plan suite (`playwright.plano.config.ts`, specs in `tests/plano/*.plano.ts`) works the same way on :3200/:3203. Its backend is `../folcstore-backend/tests/iniciar-plano.mjs`, which imports `base-db.json` into a fresh temp DB on every run (the Express equivalent of `npm run produzirDB`). Plan accounts (`comprador@gmail.com`, `artesao1@folcstore.com.br`, `admin@gmail.com`, ...) use password `SEED_PASSWORD` (default `senha123`), not the plan's `senha`, because the backend requires at least 8 characters.

To work locally against the real backend, run `npm run dev` in `../folcstore-backend` (API on :3003, Swagger at `/api-docs`) as well as here. To get the plan's data there, run `npm run db:importar-base -- --reset` in the backend.

After switching backend branches, run `npm run db:generate` there. A stale Prisma client makes almost every backend test fail.

## Backend: Express (json-server is legacy)

**`src/services/backendApi.ts`** calls the Express API (`NEXT_PUBLIC_BACKEND_URL`, default `http://localhost:3003/api`). It attaches the JWT from `sessionStore` and calls `logoutAll()` on a 401 for the current session token. Use `mensagemErro()` to surface the backend's `{ erro }` / `{ campos: [{mensagem}] }` error bodies in the UI.

Status as of 2026-11-29:
- `main` still has `src/services/apiService.ts` (the json-server client), used by reviews and the admin/artesão dashboards.
- Frontend PR #3 moves those to Express and deletes `apiService`.
- json-server (`npm run produzirDB && npm run api`, :3001) and `base-db.json` remain only as the Plano de Testes data source.

Delivery state is per order **item**. The backend uses `AGUARDANDO_ENVIO`/`ENVIADO`/`ENTREGUE`, and `orderService` maps these to the UI values `aguardadoEnvio`/`Enviado`/`Entregue`. `Order.id` in the UI is the item id. Reviews are created from an `itemPedidoId`, and the artisan's reputation is computed by the backend.

The Express and json-server contracts differ:

| | Express | json-server |
| --- | --- | --- |
| Product routes | `/produtos` | `/products` |
| Prices | integer cents (`precoCentavos`) | reais |
| Lists | paginated `{ dados, pagina, limite, total, totalPaginas }` | plain arrays |
| Login | `POST /auth/login` returns a JWT | email/password lookup |

Accounts that exist only in json-server cannot log in to Express. Payment is only simulated.

The backend contract is in `../folcstore-backend/docs/openapi.yaml` and `docs/compra-local.md`.

## State and sessions

- `src/store/sessionStore.ts` (Zustand `persist`) keeps one `token` and the profile for whichever role is logged in (`customer` / `artesao` / `admin`). Every role-specific logout calls `logoutAll`.
- `src/store/cartStore.ts` holds the cart on the client. `components/CommerceSession.tsx` syncs it with the backend cart.
- Routes are grouped by role under `src/app/customer`, `src/app/artesao` and `src/app/admin`, and each role has its own login and register pages. Shared UI is in `src/app/components`.

## Recommendations

`recommendationApiService.buscarRecomendacoes` calls `GET /recomendacoes` (which the backend forwards to a Python service on :3004). It drops inactive, out-of-stock and already-bought items. On any error it falls back to the local heuristic in `recommendationService.getRecommendedIds`. `docs/design.md`, `docs/requirements.md` and `docs/product.md` describe the planned recommendation module, which is broader than what exists now.
