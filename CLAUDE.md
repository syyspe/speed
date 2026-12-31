# Project Instructions for Claude

speed is a small speedometer web app.

## Commands

- Build: `npm run build`
- Test: `npm test`
- Lint: `npm run lint`
- Format: none yet, no formatter is set up
- E2E: `npx playwright test` — Playwright 1.66.1, Chromium
- Dev server: `npm run dev`
- Deploy: every merge to `master` publishes to https://syyspe.github.io/speed/
  through `.github/workflows/deploy.yml`

Test is the gate before a PR. E2E is slower and starts its own server; the
verifier, Stage 4 and the autopilot run it after Test when it's set.

Expected healthy output for tests: `Test Files  N passed (N)`, no failures.

## Conventions

- Language/runtime: TypeScript 7.1.2, Node 26.15.1 LTS (`.nvmrc`)
- Framework: React 19.3.1, Vite 8.4.6
- Dependency policy: no new dependencies without approval
- Tests: Vitest 5.1.2 unit tests sit beside the code as `src/**/*.test.{ts,tsx}`;
  browser tests go in `e2e/*.spec.ts`.
- Errors: no server and no caller, so no error type or central handler. A
  browser API failure the rider can fix shows a message saying how; any other
  shows `--`. Unexpected errors propagate to the browser console.
- Logging: none. The app runs only on the rider's phone, where nobody reads a
  log. No `console.*` in committed code.
- UI: a road sign, not a dashboard. Pure `#000` on `#fff` in every mode; no
  other colour, no motion, no decoration. One typeface, `system-ui`, bold with
  tabular figures. The digits are SVG text that scales to the free space;
  messages are plain sentences below the digits or in place of them.

## Architecture

- `src/` — the React app; it runs entirely in the browser, with no server of its own
- `public/` — static files served as they are
- `e2e/` — Playwright browser tests
- `dist/` — build output, never edited by hand or committed
- Details: `docs/architecture.md`; every doc is indexed in
  `docs/content-plan.md` and kept current by the `document` skill.

One line per top-level directory, plus the rules that bind them. How the
code works goes in `docs/`, where drift is checked; this section isn't.

## Things Claude gets wrong here

> Add to this list the second time Claude makes the same mistake — see
> `REVIEW.md` for the review-feedback loop that feeds this section.

## Working agreement

- Nothing gets implemented without a committed plan first — the `sdlc`
  skill's "Rules that don't bend".
- One stage per session: at a stage's commit, hand off and stop — the `sdlc`
  skill's "Handing off".
- Skills in `.claude/skills/` encode policy — check the relevant one
  before starting work that matches its trigger conditions; don't wait to
  be flagged. In particular: `simple-code` applies to every function and
  file you touch while writing or editing code, unconditionally — its
  limits and no-cleverness/no-defensive-code rules are active from the
  first line, not a checklist for after `verifier` or review catches
  something. `error-handling` applies the same way to any code that can
  fail, and the `Errors:` line above is the contract it keeps consistent;
  `logging` likewise for anything that logs, against the `Logging:` line.
- Hooks in `.claude/hooks/` are hard guardrails, not suggestions — if one
  blocks you, that's a signal to stop and check with me, not to work
  around it.
- The default branch is PR-only. Never push to it directly, however small
  the change or however clearly it was asked for — commit on a branch and
  open a PR. `default-branch-guard.sh` enforces this.

## The loop

Four stages, one slug per branch — run `/sdlc`;
`.claude/skills/sdlc/SKILL.md` has the table and the rules, including the
trivial-change exception.

## Session hygiene

- **Prefer reading to a subagent.** Don't use `Explore` for "where does X
  live"; let `verifier` read the diff in Stage 4 rather than re-reading it
  here.
- **Don't resume a cold session.** Stepping away mid-stage: commit what
  exists and start fresh later.

Why: `.claude/skills/sdlc/session-economy.md`.
