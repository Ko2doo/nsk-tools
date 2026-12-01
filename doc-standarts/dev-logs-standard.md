# Standard: dev_logs

Goal: don't bloat a new session's context. Instead of the agent re-reading
the whole chat history, it reads `dev_logs/dev_logs.md` directly — only
what's still not done. Finished work moves to `dev_logs/complite_logs.md`
and isn't loaded by default anymore.

## Files

- `dev_logs/dev_logs.md` — all open tasks. No split by category (project vs.
  harness/tooling) — everything open lives in this one file.
- `dev_logs/complite_logs.md` — all done/cancelled tasks, moved here once
  finished. Reference only.

## File-growth rule

- `dev_logs/dev_logs.md` must not grow forever. Once a task is done — its
  block is moved (cut out) into `dev_logs/complite_logs.md`; only unfinished
  tasks stay in `dev_logs/dev_logs.md`.
- If a file is still large even after moving out finished work (several big
  tasks in parallel) — split it into several files (`dev_logs-2.md`, ...)
  instead of keeping everything in one sheet.
- Break a large task into subtasks (stages) right when it's logged — don't
  wait for it to grow on its own.

## Language

This single canonical rule covers every file in this system — this
standard, `.claude/rules/dev-logs.md`, `.claude/commands/savelogs.md` /
`updatelogs.md`, and any other config/rule text for the agent: always
**English** — same convention as code. The actual log _entries_ in
`dev_logs/` stay in **Russian** — those are read by the human too.

## File format

Format is `.md`. No footer needed. Each task is its own block:

**Task header:**

```
## [ ] YYYY-MM-DD HH:MM — Task title
```

- Date + time (24h, local) — when the task was logged (or last meaningfully
  updated). Get the real current time (e.g. `date "+%Y-%m-%d %H:%M"`) — don't
  guess it or reuse an earlier timestamp from the same session.
- The checkbox in the header — task status:
  - `[ ]` — still open.
  - `[x]` — done. Move the block to `dev_logs/complite_logs.md`.
  - `[~]` — cancelled/decided-against (not done, not going to be). Append
    one line to the body saying why (`Отменено: ...`), then move the block
    to `dev_logs/complite_logs.md` same as a done task — this keeps the "why
    we didn't do X" reasoning instead of silently deleting it.

**Task body:** a short description — what the task actually was, essentially
the same as a dev-log summary of the conversation. No excess detail, 1–3
sentences, in Russian (see Language above).

**Stages (subtasks):** for a large task — a stage list right under the body:

```
### Этапы
- [ ] Stage 1 — short description
- [ ] Stage 2 — short description
```

Each stage runs automatically, without asking the user — every decision is
already covered by the project's rules (`.claude/rules/`, `doc-standarts/`,
memory). Ask the user only where it's genuinely ambiguous or the rules
conflict.

## Example entry

```markdown
## [ ] 2026-11-18 14:52 — Инвентаризация команд CLI

Собрать список всех команд (create, import, imagemin, base64) и свести их
опции в единый справочник — нужно как основа для обновления README.

### Этапы

- [ ] Пройти по всем командам в src/bin/commands, выписать опции
- [ ] Сгруппировать по назначению
- [ ] Свести в единый список для README
```

A cancelled task, once moved to `complite_logs.md`:

```markdown
## [~] 2026-11-20 13:49 — Поддержка AVIF в imagemin

Отменено: imagemin-avif нестабилен и плохо поддерживается, достаточно
текущего набора форматов (YAGNI) — вернуться, если появится реальный кейс.
```

## When to update

Never hand-edit `dev_logs/` ad hoc — always through one of these two
commands, so the format/file-list logic lives in one place:

- `/savelogs` (`.claude/commands/savelogs.md`) — syncs the logs with this
  session's own actual progress (done/in-progress/new tasks). Runs manually
  or automatically via the token-limit hook (`.claude/hooks/context.mjs`).
- `/updatelogs` (`.claude/commands/updatelogs.md`) — applies an explicit
  one-off edit the user asked for that isn't itself session progress:
  logging a task from something the user just described, cancelling a task
  (`[~]`, see File format above), rewording an entry, splitting/merging a
  file.
