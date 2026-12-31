---
brief: brief/001-speedometer.md
branch: 001-speedometer
date: 2026-12-31
---

# Speedometer — Plan

## Context

The Vespa's own speedometer is inaccurate. This replaces the Vite starter page
with a full-screen GPS speed readout for an iPhone on iOS 26 or later. On
approval, this file is committed as `plans/001-speedometer.plan.md`; nothing is
built in this session.

The brief's open questions, answered:

- **iOS version:** 26 or later (user). Wake lock in Home Screen apps has worked
  since iOS 18.4 (WebKit bug 254545, comment 65), so no workaround is needed.
- **Tap before GPS or wake lock:** not settled by the sources. WebKit bug 255363
  says in 2023 that a wake lock needs a tap; it was later closed as fixed without
  saying what changed. So the app starts by itself, and asks for a tap only if
  iOS refuses the lock (user).
- **Location denied:** a message saying where to allow it replaces the digits.
- **Stale after:** 3 seconds (user).

## Affected files

- `src/speed.ts` (new) — `formatSpeed(metresPerSecond)`: the km/h text, or `--`
- `src/useSpeed.ts` (new) — hook around `watchPosition`: speed, staleness, denied
- `src/useWakeLock.ts` (new) — hook around the Screen Wake Lock API
- `src/App.tsx` — replaced: digits, denied message, tap line
- `src/App.css`, `src/index.css` — replaced: black on white, full-screen layout
- `src/speed.test.ts` (new), `src/App.test.tsx` — unit tests
- `src/assets/`, `public/icons.svg` — deleted, only the starter page uses them
- `index.html` — manifest and touch icon links
- `public/manifest.webmanifest`, `public/icon-180.png`, `public/icon-192.png`,
  `public/icon-512.png` (new), `public/favicon.svg` (replaced) — Home Screen app
- `e2e/fakes.ts` (new) — fake GPS, wake lock and visibility, and `inkBox`
- `e2e/speed.spec.ts`, `e2e/layout.spec.ts`, `e2e/denied.spec.ts`,
  `e2e/wake-lock.spec.ts`, `e2e/home-screen.spec.ts` (new) — the denied test
  has its own file because the others all use the fake GPS
- `CLAUDE.md` — the `Errors:`, `Logging:` and `UI:` lines (step 1), and the
  `src/assets/` line under Architecture removed

`e2e/smoke.spec.ts`, `src/main.tsx` and the configs stay as they are.

## Work order

1. `Show the speed`: replace the starter page with the speed as text, from
   `watchPosition` with `enableHighAccuracy: true, maximumAge: 0`. Convert with
   ×3.6 and round to a whole number. A `null` or negative speed is no reading.
   Delete the starter assets and styles; set `color-scheme: light`, black on
   white. Record the contracts below in `CLAUDE.md`. — test: unit
   `formatSpeed` (0 → `0`, 12.5 → `45`, null → `--`), unit `shows -- before the
   first reading`, e2e `shows the GPS speed in km/h`, e2e `shows -- without a
   speed`, e2e `is black on white in dark mode`
2. `Fill the screen`: draw the speed as SVG text in a box that takes all the
   space, as described under UI. — test: e2e `fills the screen in portrait`,
   e2e `fills the screen in landscape`, e2e `fits three digits`
3. `Drop old speeds`: each valid reading restarts a 3 s timer that sets `--`.
   A reading with no speed doesn't restart it. Hiding the app sets `--` at once,
   since iOS pauses timers in the background. — test: e2e `shows -- after 3
   seconds without a reading`, e2e `a reading without a speed does not keep the
   old one`, e2e `shows -- on return until a new reading`
4. `Explain denied location`: on `PERMISSION_DENIED`, show the message instead
   of the digits. Other GPS errors need no code: step 3's timer shows `--`. —
   test: e2e `says how to allow location`
5. `Keep the screen on`: request a screen wake lock at start, when the app
   becomes visible again, and when the lock is released while visible. — test:
   e2e `keeps the screen on`, e2e `takes the lock again on return`, e2e `takes
   the lock again when it is released in use`
6. `Ask for a tap when refused`: when a request is rejected, show the tap line.
   It is a real `<button>` whose hit area covers the screen, because iOS doesn't
   reliably send clicks from plain elements. A tap requests again, and the line
   goes away on success. — test: e2e `asks for a tap when the lock is refused`
7. `Add to Home Screen`: manifest with `display: standalone`, name `Speed`,
   white colours, and relative `start_url` and icon paths, so it also works
   under `/speed/` on GitHub Pages. Icon: heavy black digits on white. Draw it
   as `favicon.svg` and render the PNGs once with Playwright's Chromium from a
   throwaway script; no new dependency. — test: e2e `can be added to the Home
   Screen`

## Assumptions

- No visible "km/h" — the only rider knows the unit, and the space goes to the
  digits. Screen readers get "45 km/h".
- In portrait the digits fill the width, with white above and below — filling
  the height too would mean stretching them out of shape.
- One and two digits, and `--`, share one size; three digits are smaller — so
  the size doesn't jump at 10 km/h, only at 100.
- No smoothing — the phone's GPS speed is already filtered, and more would add
  lag. At a standstill it may flicker between 0 and 1.
- Negative speed counts as no reading — the API's spec rules it out, but it is
  external input and the check is one comparison.
- Opening the app needs a network connection — offline use isn't in the brief.
- Tests use a fake `navigator.geolocation` — Playwright's own can't set a speed.

## Contracts

- Errors: no server and no caller, so no error type or central handler. A
  browser API failure the rider can fix shows a message saying how; any other
  shows `--`. Unexpected errors propagate to the browser console.
- Logging: none. The app runs only on the rider's phone, where nobody reads a
  log. No `console.*` in committed code.
- UI: a road sign, not a dashboard. Pure `#000` on `#fff` in every mode; no
  other colour, no motion, no decoration. One typeface, `system-ui` (San
  Francisco on the iPhone, nothing to download), bold with tabular figures so
  digits don't shift. The digits are SVG text whose `viewBox` fits the figures
  tightly, one width for up to two characters and one for three; the SVG scales
  itself to the free space, centred. Messages are plain sentences at a readable
  size, below the digits or in place of them. Copy:
  - Tap line: "Tap to keep the screen on"
  - Denied: "Speed needs your location. Allow it in Settings > Privacy &
    Security > Location Services > Safari Websites, then reopen the app."

## Tests

- New: the unit and e2e tests named in the Work order.
- Updated: `src/App.test.tsx` — looks for `--` instead of the starter's `<h1>`.
- Failure cases:
  - location denied → the message (uses Chromium's real denial, not the fake)
  - no fix, or the signal is lost → `--` within 3 s
  - a reading without a speed → `--`, or the last speed until its 3 s are up
  - wake lock refused → the tap line; the speed still shows
- How the fakes work:
  - The fake GPS keeps its latest reading and delivers it when the app starts
    watching, so a test can't lose one sent before React mounts. Sending with
    nobody watching does nothing, so the tests also reach their screenshots on
    the starter page.
  - The 3 s tests use Playwright's `page.clock`.
  - `inkBox` finds the edges of the dark pixels in a screenshot. The layout
    tests need the digits inside the viewport and covering at least 85% of its
    width (portrait, 390×844) or height (landscape, 844×390). Measuring the
    text element would include the font's empty space.
- Verification command: `npm test`, `npx playwright test`; also `npm run lint`
  and `npm run build`

Only the phone can show these, on the first ride after the publishing stream:
real GPS speed, whether the tap line ever appears, that the screen stays on, the
GPS resuming after the app was hidden, the Settings path in the denied message,
and how the San Francisco digits fit.

## Docs

- Update: `docs/architecture.md` — purpose, parts and `sources` still describe
  the starter page; add the two hooks and the manifest.
- Update: `docs/content-plan.md` — drop the `src/assets/` exclusion.
- New: none — the app is small enough for the architecture page.

## Proof

Each test attaches its screenshot before asserting.

1. e2e `shows the GPS speed in km/h` — 45 for a reading of 12.5 m/s
2. e2e `fits three digits` — 108 across the screen and nothing else on it
3. e2e `fills the screen in portrait` — 45 edge to edge across the width
3. e2e `fills the screen in landscape` — 45 edge to edge across the height
4. e2e `is black on white in dark mode` — black digits on white with the phone
   set to dark
5. e2e `takes the lock again on return` — the speed with no tap line. The lock
   itself can't be seen; the test checks it.
5. e2e `asks for a tap when the lock is refused` — the speed with the tap line
6. e2e `shows -- after 3 seconds without a reading` — `--` where 45 was
7. e2e `can be added to the Home Screen` — the app icon; the test checks the
   manifest. Opening without Safari's bars shows only on the phone.

---

**Next stage:** run `/sdlc`.
