# Working in this repository

Next.js 16 (App Router), React 19, MUI, Prisma on MongoDB. JavaScript only. Node 22.

## Commands
- `npm run dev`: local server
- `npm run check`: lint, tests with coverage thresholds, dependency audit. Same tasks as Vercel CI
- `npm run build`: production build
- `npm run test:browser`: browser test, needs Microsoft Edge and a server on port 3100. Not run in CI

## Rules
- `src/app` files only wire routes; a page re-exports a feature component.
- Inside one feature or shared module use relative imports; across modules use `@/`.
- Components, hooks, `api/` and `shared/` never import `server/` code (ESLint enforces it).
- Modules covered by `npm test` use relative imports only, because Node does not resolve `@/`.
- New behaviour comes with a test in `tests/`.

## Delivery
- Work on a branch and open a pull request; `main` deploys to production.
- Done means `npm run check` passes and every pull request check is green.
- Do not use Force Promote or `--no-verify`.
- Never commit `.env`; add new variable names to `.env.example`.
