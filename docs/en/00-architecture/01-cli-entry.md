# CLI Entry

`src/bin/cli.ts` is the single entry point — it assembles the yargs app and does nothing else.

```ts
const pkg: PackageJson = JSON.parse(
  system.fs.readFileSync(
    system.node_path.resolve(system.__dirname, "./package.json"),
    "utf-8",
  ),
);

yargApp
  .scriptName("nsk-tools")
  .version(pkg.version)
  .command(COMMANDS)
  .option(GLOBALOPTIONS)
  .demandCommand()
  .recommendCommands()
  .strict(true)
  .command(
    "*",
    false,
    (y) => y,
    () => yargApp.showHelp(),
  )
  .fail((msg, err) => {
    const text = msg || err?.message;
    if (text) console.error("\n" + text + "\n");
    process.exitCode = 1;
  })
  .parse();
```

## What's decided here

- **Version and description** are read straight from `package.json` (not hardcoded), so they can't drift at release time.
- **`COMMANDS`** — the array of all top-level commands, assembled in `commands/index.ts`.
- **`.strict(true)`** — any unknown flag or argument is an error, not a silently ignored typo.
- **The `'*'` command** — when no command is given at all, `--help` is shown instead of an error.
- **A single `.fail()`** — the whole CLI handles errors in one place: no stack trace, `exitCode = 1`, so the exit code is usable by CI/scripts.
