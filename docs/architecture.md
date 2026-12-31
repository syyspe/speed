# Architecture

<!-- sources: index.html src/main.tsx src/App.tsx src/speed.ts src/useSpeed.ts src/useWakeLock.ts src/App.css src/index.css public/manifest.webmanifest vite.config.ts package.json playwright.config.ts .github/workflows/deploy.yml -->

Up: [content plan](content-plan.md)

## Purpose

speed is a small speedometer web app for an iPhone. It shows the GPS speed in
km/h, in digits that fill the screen, and `--` when there is no fresh reading.

## Parts

- `src/main.tsx` — mounts the app.
- `src/App.tsx` — the one screen: the digits, or a message in their place when
  location is denied, and a line to tap when the wake lock is refused. The
  digits are SVG text, so they scale with the screen. `App.css` lays the screen
  out; `index.css` sets the page-wide colours and font.
- `src/useSpeed.ts` — watches the Geolocation API. It gives the speed in metres
  per second, or `null` when no valid reading has come for 3 seconds or the app
  has just been hidden or shown, and says whether location is denied. A reading
  with a `null` or negative speed is ignored.
- `src/speed.ts` — turns metres per second into the text on screen.
- `src/useWakeLock.ts` — keeps the screen on through the Screen Wake Lock API.
  The browser releases the lock when the app is hidden, so it is requested
  again on return, and also if it is released while the app is visible. If the
  browser refuses, `App.tsx` shows the line to tap, which asks again.
- `public/` — static files Vite serves as they are: the icons, and
  `manifest.webmanifest`, which makes the app open from the Home Screen without
  Safari's bars. Its paths are relative, so it also works under a subpath.
- `e2e/` — Playwright browser tests. `fakes.ts` replaces the GPS, the wake lock
  and the page's visibility.

There is no server part: `npm run build` type-checks and writes static files
to `dist/`. GitHub Pages serves them at https://syyspe.github.io/speed/, so
`vite.config.ts` sets the base path `/speed/`, for the dev server too.

## Entry points

- **App:** `index.html` loads `src/main.tsx`, which renders `App`.
- **Development:** `npm run dev` starts Vite's dev server.
- **Unit tests:** `npm test` runs Vitest, configured in `vite.config.ts`.
- **Browser tests:** `npx playwright test`, configured in
  `playwright.config.ts`, builds the app and serves `dist/` with Vite's preview
  server on port 4173.
- **Publishing:** `.github/workflows/deploy.yml` runs on every push to `master`.
  It runs the unit and browser tests, then publishes the `dist/` that the
  browser tests ran on. If a test fails, the previous version stays live.
