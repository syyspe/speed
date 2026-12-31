---
slug: 002-github-pages-deploy
date: 2026-12-31
needs: []
---

# Publish to GitHub Pages

## Problem

The speedometer only runs on the development machine. Safari gives GPS access
only to HTTPS pages, so it can't be used or tried on the iPhone until it is
published.

## What done looks like

1. The app opens at https://syyspe.github.io/speed/.
2. Every merge to `master` publishes it, without a manual step.
3. If a unit or browser test fails, nothing is published and the previous
   version stays live.
4. On the iPhone, the published app asks for location and shows a speed.
5. Added to the Home Screen, it has its own icon and opens without Safari's
   bars.

Items 4 and 5 are checked by hand on the phone, after the PR has merged: that
is when the app is first published.

## Approach

- A GitHub Actions workflow, run on every merge to `master`: unit tests,
  browser tests, build, publish with GitHub's own Pages actions.
- Rejected: committing the build to a `gh-pages` branch, because it puts build
  output in git.
- Rejected: publishing only when started by hand, because `master` and the live
  app could drift apart.
- The site is served under `/speed/`, but the Vite config sets no base path, so
  the built page looks for its files at `/`. The build has to use the subpath.

## Out of scope

- Running the tests on pull requests. They run locally before each PR, and a
  failing merge isn't published.
- The test on a real ride: it comes later.
- A custom domain.
- Preview versions for pull requests.
- Offline use.

## Open questions

- GitHub Pages isn't enabled on the repo yet. Who switches it on in the repo
  settings, and when? It has to be on before the first publish can work.

---

**Next stage:** run `/sdlc`.
