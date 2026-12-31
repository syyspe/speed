---
brief: brief/002-github-pages-deploy.md
branch: 002-github-pages-deploy
date: 2026-12-31
---

# Publish to GitHub Pages — Plan

## Context

Safari gives GPS access only to HTTPS pages, so the app can't be used on the
iPhone until it is published. Every merge to `master` will test the app, build
it and publish it at https://syyspe.github.io/speed/. The site lives under
`/speed/`, which the build doesn't know about yet.

## Affected files

- `playwright.config.ts` — build the app and serve the build with
  `vite preview`, instead of starting the dev server.
- `vite.config.ts` — `base: '/speed/'`.
- `e2e/home-screen.spec.ts` — expect every path under `/speed/`.
- `.github/workflows/deploy.yml` — new: test, build, publish.
- `CLAUDE.md` — the `Deploy:` line.
- `brief/found-002-github-pages-deploy.md` — new: one problem found while
  planning. Committed with this plan.

## Work order

1. `test the production build`: in `playwright.config.ts`, set the `webServer`
   command to `npm run build && npm run preview -- --port 4173 --strictPort`
   and `url` to `http://localhost:4173`. Keep `reuseExistingServer: false`. All
   existing browser tests must pass. — test: none: no behaviour change
2. `serve under /speed/`: set `base: '/speed/'` in `vite.config.ts`. Vite then
   prefixes the icon, manifest, script and style links in the built
   `index.html`. — test: e2e `can be added to the Home Screen`, changed first:
   - It opens `/speed/icon-512.png` for the screenshot, then `/speed/`.
   - It expects the links `/speed/manifest.webmanifest` and
     `/speed/icon-180.png`, and loads both from there.
   - It fails on the manifest link, which is still `/manifest.webmanifest`.

   The other tests keep `page.goto('/')`: Vite's preview server redirects `/`
   to the base path. `public/manifest.webmanifest` is already relative and
   doesn't change.
3. `publish on merge`: add `.github/workflows/deploy.yml` as described below,
   and change `CLAUDE.md`'s `Deploy:` line to say that every merge to `master`
   publishes to https://syyspe.github.io/speed/ through that workflow. — test:
   none: no behaviour change in the app; only GitHub can run the workflow

### The workflow

- Trigger: `push` to `master`, nothing else.
- `permissions: contents: read` for the workflow.
- `concurrency`: group `pages`, `cancel-in-progress: false`, so a publish is
  never cut off halfway and two never run at once.
- Job `build` (`ubuntu-latest`, `timeout-minutes: 15`), in this order:
  1. checkout
  2. setup-node with `node-version-file: .nvmrc` and `cache: npm`
  3. `npm ci`
  4. `npm test`
  5. `npx playwright install --with-deps chromium`
  6. `npx playwright test`
  7. upload-pages-artifact with `path: dist`. A comment says that Playwright's
     run built `dist/`, so the files published are the files tested.
- Job `deploy` (`needs: build`, `timeout-minutes: 10`): permissions
  `pages: write` and `id-token: write`; environment `github-pages`, with its
  URL from the deployment's `page_url`; one step, deploy-pages.

A failing step ends `build`, and `deploy` then doesn't run, so the previous
version stays live.

Pin the actions to SHAs, as `claude-review.yml` does. Dependabot already keeps
such pins current. Latest releases on 2026-12-31:

| Action | Version | SHA |
|---|---|---|
| `actions/checkout` | v7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/setup-node` | v7.2.0 | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` |
| `actions/upload-pages-artifact` | v5.0.1 | `184611a949513b20f61dfa428290541c8711cfdf` |
| `actions/deploy-pages` | v5.0.1 | `368f82528645a54fb793d4d04e342629a3f51346` |

## Turning Pages on (brief's open question)

Decided with the user: Claude does it in Stage 4, after the PR is open and
before the user merges, and asks first:

```bash
gh api -X POST repos/syyspe/speed/pages -f build_type=workflow
```

This publishes nothing by itself. Stage 4 must not hand the PR over for
merging until this is done, or the first publish fails.

## Assumptions

- Browser tests run on the production build, locally too — the user chose this
  over the dev server.
- There is no separate build step in the workflow — Playwright's run already
  builds, and a second build would publish files that weren't tested.
- The preview server uses port 4173, Vite's default for it — a running
  `npm run dev` on 5173 then doesn't block the tests.
- The base path applies to `npm run dev` as well, which moves to
  `http://localhost:5173/speed/` — one setting for every mode, and Vite prints
  the address.
- `actions/configure-pages` is left out — it mainly supplies the base path,
  which is fixed in `vite.config.ts`.
- Lint isn't run in the workflow — the brief names only unit and browser tests.

## Tests

- Updated: e2e `can be added to the Home Screen` — paths under `/speed/`
- All other browser tests stay as they are, and now run on the build.
- Verification command: `npm test`, then `npx playwright test`

## Docs

- Update: `docs/architecture.md` — browser tests run on the build on port 4173,
  not on a dev server on 5173; the app is served under `/speed/`; how it is
  published. Add `.github/workflows/deploy.yml` to its `sources`.
- Update: `docs/content-plan.md` — the entry points table gets the deploy
  workflow.

## Proof

1. `npm run build && cat dist/index.html` — every `href` and `src` starts with
   `/speed/`. The live address is checked after the merge.
2. `cat .github/workflows/deploy.yml` — it runs on a push to `master`. The run
   itself can only be seen on GitHub after the merge.
3. `cat .github/workflows/deploy.yml` — both test steps come before the upload,
   and `deploy` needs `build`.
4. None — needs the published app and a real iPhone.
5. e2e `can be added to the Home Screen` — the app icon, loaded from under
   `/speed/`. Opening without Safari's bars shows only on the phone.

### After the merge

1. `gh run watch` on the deploy run: both jobs pass.
2. `curl -sI https://syyspe.github.io/speed/` answers 200.
3. On the iPhone, the user opens the address, allows location and sees a speed.
4. On the iPhone, the user adds it to the Home Screen: it has its own icon and
   opens without Safari's bars.

## Risks / rollback

- A bad version that passes the tests goes live on merge. Revert the PR: that
  merge publishes the earlier code again.
- To take the site down: `gh api -X DELETE repos/syyspe/speed/pages`.
- `master` has moved on by PR #4, which changes `CLAUDE.md`'s dependency policy
  line and deletes `brief/found-001-speedometer.md`. This plan touches neither,
  so no conflict is expected.

---

**Next stage:** run `/sdlc`.
