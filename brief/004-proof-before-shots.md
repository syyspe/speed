---
slug: 004-proof-before-shots
date: 2027-01-01
needs: []
---

# Keep the proof's "before" shots when a branch adds a source file

## Problem

When a branch adds a unit test for a new source file, its proof page has no
"before" shots. `.claude/autopilot/before.py` copies the branch's test files
onto the old code. The file that the new unit test imports doesn't exist there,
so the `tsc -b` in the e2e build fails and no test runs. The page then says "the
run on the old code has no test of that name" for every test, even one that
existed already, which hides the build error.

Found in `003-zero-when-still`, with `src/standstill.test.ts`. The passes and
failures of the proof itself are not affected.

## What done looks like

1. A branch that adds a source file and its unit test gets "before" shots for
   the e2e tests that can run on the old code.
2. When the run on the old code can't start, the page says so and shows the
   error, not that the test is missing.

## Approach

Left to the plan.

## Out of scope

- Any change to what passes or fails the proof.

## Open questions

- Fix it here, or in the skeleton that `.claude/` comes from, so that a later
  skeleton update doesn't overwrite it?

---

**Next stage:** run `/sdlc`.
