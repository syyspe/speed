# Architecture

<!-- sources: index.html src/main.tsx src/App.tsx src/App.css src/index.css vite.config.ts package.json playwright.config.ts -->

Up: [content plan](content-plan.md)

## Purpose

speed is a small speedometer web app. The code today is the Vite React
starter page; no speedometer exists yet.

## Parts

- `src/` — the React app: `main.tsx` mounts it, `App.tsx` is the one
  component, `index.css` holds page-wide styles and `App.css` the component's.
- `src/assets/` — images that `App.tsx` imports.
- `public/` — static files Vite serves as they are.
- `e2e/` — Playwright browser tests.

There is no server part: `npm run build` type-checks and writes static files
to `dist/`.

## Entry points

- **App:** `index.html` loads `src/main.tsx`, which renders `App`.
- **Development:** `npm run dev` starts Vite's dev server.
- **Unit tests:** `npm test` runs Vitest, configured in `vite.config.ts`.
- **Browser tests:** `npx playwright test`, configured in
  `playwright.config.ts`, starts its own dev server on port 5173.
