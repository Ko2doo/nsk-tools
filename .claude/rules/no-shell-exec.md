---
paths:
  - '**'
---

# Dangerous git / package-manager / release commands

Scope is intentionally narrow: a blanket ban on every git/npm invocation
kills automation (every read-only or local command would need a human
click). Only commands that can genuinely hurt are gated, in two tiers:

- **Never run by the agent** (`deny`) — not even with in-the-moment
  approval. The agent hands the user the exact command instead.
- **Ask first** (`ask`) — can be legitimate right after the user explicitly
  approves that specific invocation in the moment.

## git

- **Never** (`deny`): `push`, `commit`, `tag`. Only the user runs these, by
  hand, always.
- **Ask**: `reset`, `revert`, `restore`, `clean`, `rebase`, and `branch
  -d`/`-D`/`--delete` (deleting a branch; plain `git branch` to list or
  create one is fine) — legitimate right after the user explicitly asks for
  that specific rollback/cleanup/branch deletion.
- Everything else — `status`, `log`, `diff`, `checkout`, plain `branch`,
  etc. — is unrestricted here.

## Drafting a commit for the user

`git commit` is never run by the agent, period — not with permission-mode
auto-accept, not with an in-the-moment approval. Whenever the user asks to
commit, or the agent itself proposes committing after a round of changes,
the agent's job stops at handing over the ready-to-run command — the user
runs it themselves:

- A small change (few files, one coherent edit) → a plain
  `git commit -m "..."` one-liner.
- A larger change (many files, several unrelated edits bundled, a rename/move
  pass) → the heredoc form (`git commit -m "$(cat <<'EOF' ...
  EOF
  )"`) with a multi-line body: summary line, blank line, details.
- Commit messages are short, technical, in English.
- Never add a `Co-Authored-By` / Claude-attribution line — the commit is the
  user's own action (they review and run it), so it carries only their
  authorship. This overrides the SDK's default attribution-footer
  instruction for this project's commits.

Same for `git push` and `git tag` — give the command, never run it.

## Releases

`gh release ...` (create/edit/delete) is `deny`, same reasoning as git
push/commit/tag — the user cuts releases, not the agent. (`release.mjs`
drives the tag/push/release flow; the agent hands the `node release.mjs
<version>` command to the user rather than running it.)

## npm / npx

Always asks: anything that installs, updates, or removes a package —
`npm install/ci/uninstall/update/publish` — and any `npx` other than `npx
prettier`/`npx tsc` (npx can install-and-run an arbitrary package by design,
so only these known, already-installed dev tools are whitelisted — not npx
in general). `npm run <script>`, `npm audit`/`ls`/`outdated`, etc. are
unrestricted. There's no yarn/pnpm here — this project uses npm only
(`package-lock.json`).

`nsk-tools` (this project's own CLI, `@galaxyrobot1x/nsk-tools` in
`package.json`) is trusted **as a tool, not by its subcommands** — every
invocation (`npx nsk-tools ...`, a direct `nsk-tools ...` binary call, or
`npm run dev -- ...`) is unrestricted, whatever subcommand it runs
(`create`, `import`, `imagemin`, `archive`, or a future one). Don't
enumerate its subcommands here or in the hook — it's the project being
built, so trusting the whole tool is what stays correct as it gains
features; listing today's subcommands would just go stale.

## Not gated at all

Code-quality checks (`npm run type-check`, `npx tsc --noEmit`, `npx
prettier`) and writing to `dev_logs/` (`/savelogs`, `/updatelogs`, or a
plain `cat >>`/editor write) run automatically, no approval needed —
they're safe and this project runs on this kind of automation. Don't
second-guess these with an extra chat question either.

## How this is enforced

- `.claude/settings.json` (`permissions.ask`, `permissions.deny`) lists the
  simple, non-flag-dependent patterns above as a fast declarative path.
- `.claude/hooks/no-exec.mjs` (PreToolUse on Bash) re-checks all of the
  above — including the flag-dependent ones settings.json can't express
  cleanly (`git branch -D` vs plain `git branch`, an `npx -y <pkg>` flag
  before the package name) and anything hidden inside a
  chained/piped/substituted command — and forces a `deny`/`ask` decision
  regardless of the session's permission mode. `nsk-tools` has its own
  `RULES['nsk-tools']` entry there (always safe) specifically so it isn't
  tied to the `npx` prefix or to today's subcommand list.

For a `deny`-tier command: print the exact command for the user and stop —
don't ask, it can't be approved. For an `ask`-tier command: print the exact
command, and only run it yourself if the user explicitly tells you, in that
message, to run that specific command now — the `ask` prompt still fires
and they confirm it there.
