---
slug: 001-speedometer
date: 2026-12-31
needs: []
---

# Speedometer

## Problem

The speedometer on my Vespa is very inaccurate. I want my iPhone to show my
real speed while I ride, in digits I can read at a glance, also in direct
sunlight.

## What done looks like

1. The app shows the current speed from the phone's GPS, in km/h.
2. The speed is the only prominent thing on screen, with the digits as big as
   the screen allows.
3. It works in portrait and landscape, and the digits fill the screen in both.
4. Black digits on a white background, for the highest contrast in sunlight.
5. The display stays on and unlocked while the app is in use.
6. When there is no reliable speed (before the first GPS fix, or after a few
   seconds without a fresh reading), it shows `--`, never an old speed.
7. It can be added to the iPhone Home Screen, and opens from its icon without
   Safari's address bar and toolbar. It still works in a normal Safari tab.

## Approach

- Runs entirely in the browser, on iPhone Safari, with no server.
- Speed comes from the browser's Geolocation API, which reports metres per
  second and can report no speed at all; that counts as no reading (item 6).
- The Screen Wake Lock API keeps the display on. The browser drops the lock
  when the app is hidden, so the app has to take it again on return.
- A Home Screen app rather than only a Safari tab, because losing Safari's bars
  leaves more room for the digits.
- Black on white only. White on black would be easier on the eyes at night, but
  sunlight is what matters here.
- Browser tests use simulated GPS. Safari gives GPS access only to HTTPS pages,
  so the test on a real ride comes after publishing.

## Out of scope

- Publishing to GitHub Pages: its own stream, right after this one.
- mph: maybe later.
- A dark or night theme.
- Any other feature, such as trip distance, top speed or maps.

## Open questions

- Which iOS version is the phone on? Wake lock in Home Screen apps was broken in
  older iOS versions; the plan should check which version fixed it.
- Does iOS need a tap before it allows the GPS prompt or the wake lock? If so,
  the app needs a start screen or a "tap to start" state.
- What does the app show if location permission is denied? `--` alone wouldn't
  say what to fix.
- How many seconds without a reading before `--` appears?

---

**Next stage:** run `/sdlc`.
