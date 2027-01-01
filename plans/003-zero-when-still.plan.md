---
brief: brief/003-zero-when-still.md
branch: 003-zero-when-still
date: 2027-01-01
---

# Show 0 when not moving — Plan

## Context

At a standstill the app shows `--`, which looks like a lost signal. It should
show `0` when the GPS readings show that the phone isn't moving, and keep `--`
for when the speed can't be worked out. On approval, this file is committed as
`plans/003-zero-when-still.plan.md`; nothing is built in this session.

The brief's open questions:

- **What does the iPhone send at a standstill?** Not confirmed. WebKit's
  `GeolocationPositionDataCocoa.mm` leaves the speed out when iOS reports a
  negative one, so Safari gives `null`. A developer on Apple's forum (thread
  825687) says iOS used to report -1 when not moving. WebKit sets no distance
  filter, so it doesn't hold back readings from a still phone, but nothing found
  says that iOS keeps sending them. The user chose to build now and check on the
  phone after the merge.
- **Does a missing speed always mean standing still?** No: Apple documents a
  negative speed only as invalid. So the app also checks that the position
  hasn't changed.

## The rule

A reading with a speed is shown as today. A reading without one (`null` or
negative) counts as speed 0 only if the phone has stood still:

- The **anchor** is the reading where the phone was last seen to arrive. Every
  reading updates it, with or without a speed:
  - accuracy worse than 20 m → no anchor
  - no anchor yet, or more than 5 m from it → this reading is the new anchor
  - otherwise the anchor stays
- The phone **has stood still** when there is an anchor and the reading's
  `timestamp` is at least 2 s after the anchor's.

Any other reading without a speed is ignored, as today. A `0` restarts the
3-second timer like any other speed, so it gives way to `--` when readings stop.

## Affected files

- `src/standstill.ts` (new) — the rule as two pure functions:
  `updateAnchor(anchor, reading)` returns the new anchor or `null`, and
  `hasStoodStill(anchor, reading)` returns a boolean. Both take
  `GeolocationPosition`. The distance is a flat-earth approximation
  (111,320 m per degree, longitude scaled by the cosine of the latitude), which
  is enough for a few metres. The three limits are named constants.
- `src/standstill.test.ts` (new) — unit tests of the rule
- `src/useSpeed.ts` — `showReading` keeps the anchor in a variable of the
  effect, next to `staleTimer`, and uses 0 as the speed when the rule says so.
  The comment on `useSpeed` says so too.
- `e2e/fakes.ts` — readings get a position, an accuracy and a timestamp (see
  Tests)
- `e2e/speed.spec.ts` — new browser tests

`src/speed.ts` and `src/App.tsx` stay as they are: `formatSpeed(0)` is already
`0`.

## Work order

1. `Detect a standstill`: add `src/standstill.ts` with the rule above. Nothing
   uses it yet. — test: unit `has stood still after 2 seconds in one place`,
   unit `has not stood still before 2 seconds`, unit `moving more than 5 metres
   starts again`, unit `east-west movement counts too`, unit `a weak signal is
   never a standstill`
2. `Show 0 at a standstill`: use the rule in `useSpeed`, and extend the fake GPS
   in the same step's test commit. — test: e2e `shows 0 when standing still`,
   e2e `shows 0 after stopping`, e2e `drops the 0 after 3 seconds without a
   reading`; and, passing already, as guards: e2e `shows -- when moving without
   a speed`, e2e `shows -- when the signal is weak`

## Assumptions

- The limits are 2 s, 5 m and 20 m, chosen by reasoning, not measured:
  - 2 s is under the 3-second limit, so stopping can go from the last speed
    straight to `0` without a flash of `--`.
  - 5 m in 2 s is 9 km/h. With a reading every second, riding faster than that
    never shows `0`. Crawling slower without a reported speed may show `0`
    briefly.
  - 20 m lets a normal outdoor fix through and keeps out the coarse positions
    that the phone falls back to without GPS, as in a tunnel.
- When the app is opened at a standstill, it shows `--` for about 2 s after the
  first good fix — one reading can't show that the phone is still.
- The anchor survives hiding the app and gaps in the readings — if the phone is
  in the same place afterwards, `0` is right, and if not, the anchor moves.
- If iOS sends no readings at all at a standstill, `--` stays — the brief asks
  for `--` after 3 seconds without a fresh reading.

## Tests

- New: the unit and e2e tests named in the Work order.
- Updated: none of the existing tests change, only `e2e/fakes.ts`:
  - `sendReading(page, { speed, metresNorth, accuracy })` is new. It sends a
    reading at that distance from a fixed start, with `timestamp: Date.now()`,
    which follows `page.clock`.
  - `sendSpeed(page, speed)` keeps its signature. Each call sends accuracy 5 and
    a position 100 m further on, so existing tests mean "moving". Without that,
    `a reading without a speed does not keep the old one` would show `0`.
- The new e2e tests use `openWithPausedClock` and a reading every second:
  - `shows 0 when standing still`: no speed, same place, 0 to 2 s → `0`
  - `shows 0 after stopping`: 12.5 m/s, then no speed in one place → `45` turns
    into `0` with no `--` between
  - `drops the 0 after 3 seconds without a reading`: `0`, then silence → `--`
  - `shows -- when moving without a speed`: 10 m further each second → `--`
  - `shows -- when the signal is weak`: same place, accuracy 100 → `--`
- Failure cases: no new boundary. A reading that can't be trusted leads to `--`.
- Verification command: `npm test`, `npx playwright test`; also `npm run lint`
  and `npm run build`

On the phone, after the merge: stand still outdoors for a minute (expect `0`),
ride off and stop (expect `0` within about 3 s, without a lasting `--`), and ride
through a tunnel or go indoors if possible (expect `--`, not `0`). If a
standstill still shows `--`, either no readings arrive or the limits are too
strict; that needs a new brief based on raw readings from the phone.

## Docs

- Update: `docs/architecture.md` — the Purpose and the `src/useSpeed.ts` entry
  say that a reading without a speed is ignored; add `src/standstill.ts` to Parts
  and `sources`.
- New: none — the architecture page still covers the whole app.

## Proof

Each test attaches its screenshot before asserting.

1. e2e `shows 0 when standing still` — `0` where `--` was
1. e2e `shows 0 after stopping` — `0` after the phone has stopped
2. e2e `drops the 0 after 3 seconds without a reading` — `--`, not the old `0`
2. e2e `shows -- when moving without a speed` — `--`
2. e2e `shows -- when the signal is weak` — `--`
2. e2e `shows -- without a speed (null)` — `--` on the first reading, before the
   phone can be known to be still

---

**Next stage:** run `/sdlc`.
