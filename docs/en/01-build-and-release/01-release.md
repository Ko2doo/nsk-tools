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

   | Commit prefix        | Goes into CHANGELOG section |
   | ----------------------- | ------------------------------- |
   | `UPD:FIX: ...`          | Updates **and** Fixes           |
   | `UPD: ...`              | Updates                         |
   | `FIX: ...`              | Fixes                            |
   | `RELEASE:` / `REL:`    | skipped                          |
   | anything else           | Other Changes                    |

6. **Git** — commits `package.json`/`CHANGELOG.md`(`/package-lock.json`), creates a new `release-v<version>` branch, tags `v<version>`, pushes the branch and the tag.
7. **GitHub Release** — if `gh` is available, creates the actual Release (`gh release create`) — it's the Release, not the tag push, that triggers `publish.yml` (`on: release: types: [published]`).
