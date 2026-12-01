# Release

`release.mjs` is a manual release process, run by the maintainer (`node release.mjs <version>`), never by the agent (see the `no-shell-exec.md` rule).

```bash
node release.mjs 2.1.7
```

## Sequence

1. **Preflight** — the branch must be `master`/`main`, the working tree must be clean, the tag `v<version>` must not already exist; `gh` availability is checked (doesn't block, only warns).
2. **Build + integrity check** — a real `npm run build`, then a cross-check that every path from `bin`/`main`/`types`/`exports` actually exists on disk **and** ends up in `npm pack --dry-run` (an `existsSync` alone isn't enough — a file can still be filtered out by `"files"`/`.npmignore`).
3. **Confirmation** — an interactive `Y/n` before any changes are made.
4. **Version** — `package.json.version` is bumped to `<version>`.
5. **CHANGELOG.md** — regenerated from the commits since the last tag, bucketed by prefix:

   | Commit prefix       | Goes into CHANGELOG section |
   | ------------------- | --------------------------- |
   | `UPD:FIX: ...`      | Updates **and** Fixes       |
   | `UPD: ...`          | Updates                     |
   | `FIX: ...`          | Fixes                       |
   | `RELEASE:` / `REL:` | skipped                     |
   | anything else       | Other Changes               |

6. **Git** — commits `package.json`/`CHANGELOG.md`(`/package-lock.json`), creates a new `release-v<version>` branch, tags `v<version>`, pushes the branch and the tag.
7. **GitHub Release** — if `gh` is available, creates the actual Release (`gh release create`) — it's the Release, not the tag push, that triggers `publish.yml` (`on: release: types: [published]`).

## `.github/workflows/publish.yml`

The project's only workflow. Fires only on a published GitHub Release (step 7 above), not on a tag/branch push:

1. `actions/checkout`
2. `actions/setup-node` (Node `22`, registry `registry.npmjs.org`)
3. `npm install -g npm@latest` — bumps npm to a version that supports OIDC (see below)
4. `npm ci`
5. `npx tsc --noEmit` — type-check
6. `node build.mjs` — build
7. `npm publish --access public`

Publishing goes through **npm Trusted Publishing (OIDC)** — there's no `NPM_TOKEN`/`NODE_AUTH_TOKEN` secret at all. The job mints its own OIDC token (`permissions: id-token: write` at the workflow level) and exchanges it for a one-time publish token — npm itself verifies the runner actually belongs to `Ko2doo/nsk-tools`, the `publish.yml` file, and the `production` environment. Requirements: npm CLI ≥ 11.5.1, Node ≥ 22.14.0 — hence the `npm install -g npm@latest` step.

One-time setup on npmjs.com (Package → Settings → Trusted publishing → GitHub Actions): organization/user `Ko2doo`, repository `nsk-tools`, workflow filename `publish.yml`, environment name `production`, plus explicitly enabling direct `npm publish` (new configs default to staged-only publishing).
