# How a change reaches the live site, and what can stop it

Pushing to `main` publishes to the live site. Three things stand in the way of a broken page.

## 1. Before the push (your computer)

`.githooks/pre-push` runs `frontend/scripts/push-check.mjs` for any push to `main`:

- lint, including `eslint-rules/no-early-read.js` (a value read before the line that declares it);
- unit tests, which include drawing every page as a phone and as a desktop;
- for the pages that use the changed files, the phone and layout browser tests, then the size budget.

Turn it on once per copy of the repository:

```bash
git config core.hooksPath .githooks
```

A change used by every page takes about five minutes; one used by a few pages is quicker. `git push --no-verify` skips it. The daily data refresh pushes from GitHub, so it is not affected.

## 2. While the host builds (Vercel)

`npm run build` calls `scripts/deploy-gate.mjs`, which on Vercel draws every page first. If one fails, the build fails and the last good version stays live.

To confirm the check ran for what is live, open `https://domesdaylive.co.uk/checked.txt`: it names the commit and says whether every page drew.

If the check itself is at fault, set `SKIP_PAGE_CHECK=1` in Vercel's environment settings for that one build, then remove it.

What it does not catch: how a page looks (layout, clipping, overlap), or a fault that only appears once real data has arrived.

## 3. After the push (GitHub)

The full checks in `.github/workflows/ci.yml` run on every push to `main`. They do not stop publication; a failure means something is wrong on the live site, or the check is.
