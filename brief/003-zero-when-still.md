---
slug: 003-zero-when-still
date: 2027-01-01
needs: []
---

# Show 0 when not moving

## Problem

When the app is on and the phone is not moving, it shows `--`. That looks like a
lost signal, when the real speed is known: 0.

## What done looks like

1. When the GPS readings show that the phone is not moving, the app shows `0`.
2. When the speed can't be worked out (no signal, before the first GPS fix, or
   no fresh reading for 3 seconds), it still shows `--`, never `0` or an old
   speed.

This narrows item 6 of `001-speedometer`: a reading without a speed no longer
always counts as no reading.

## Approach

- Today `src/useSpeed.ts` ignores a reading whose speed is `null` or negative,
  so `--` appears 3 seconds after the last reading with a speed. The likely
  cause is that the iPhone sends such readings at a standstill. This has not
  been confirmed on a phone.
- Tell "readings arrive and show no movement" from "no usable readings", and
  show `0` only for the first.
- Rejected: showing `0` whenever there is no speed. In a tunnel it would say `0`
  while riding.

## Out of scope

- Any other change to what the app shows, or to the 3-second limit.

## Open questions

- What does the iPhone send at a standstill: readings with a `null` or negative
  speed, or no readings at all? If none, item 1 needs another sign of standing
  still, such as the last known speed being close to zero.
- Does a missing speed always mean standing still? It may also be missing while
  moving, such as just after the first fix or with a weak signal. If so, the
  app has to check something more, such as whether the position has changed
  given its accuracy.

---

**Next stage:** run `/sdlc`.
