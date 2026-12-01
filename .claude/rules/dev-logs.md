---
paths:
  - "dev_logs/**"
---

# dev_logs

Format and the file-growth rule are defined in
`doc-standarts/dev-logs-standard.md` — read it before touching `dev_logs/`
by hand, don't reinvent the format here.

## Required

- At the start of a new session — read `dev_logs/dev_logs.md` to see what's
  left to do. `dev_logs/complite_logs.md` is for reference only, don't
  re-read it unless asked.
- All tasks (project and tooling/harness alike) live in the same file —
  `dev_logs/dev_logs.md` — don't split them by type.
- Don't hand-edit `dev_logs/` ad hoc. Use `/savelogs` to sync the logs with
  this session's own actual progress, and `/updatelogs` for an explicit edit
  the user asked for (log/cancel/reword a task, split/merge a file) that
  isn't itself session progress.
- Break a large task into stages with checkboxes right when it's logged, not
  after the fact. Execute stages without asking the user, as long as the
  decision is already covered by the project's rules — ask only where it's
  genuinely ambiguous.
