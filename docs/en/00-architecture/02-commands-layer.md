# Commands Layer

Every file in `commands/` is a `yargs.CommandModule` with four fields: `command`, `describe`, `builder`, `handler`.

```ts
export const command = "component <names..>";
export const describe = "...";

export const builder = (yargs: Argv): Argv<ComponentAppOption> => {
  yargs.positional("names", {
    type: "string",
    array: true,
    demandOption: true,
  });
  return yargs as Argv<ComponentAppOption>;
};

export const handler = async (
  argv: ArgumentsCamelCase<ComponentAppOption>,
): Promise<void> => {
  const { default: createComponentApp } =
    await import("../../utils/createComponentApp.js");
  await createComponentApp({ names: argv.names });
};
```

## Rules of this layer

- **`builder`** describes flags/positional arguments and their validation (`choices`, `demandOption`, `coerce`) — no business logic.
- **`handler`** does nothing itself: it lazily (`await import(...)`) loads the matching `utils/*App.ts` and hands it the already-typed `argv`. The lazy import means invoking one command doesn't pull in every other command's code.
- **Nested commands** (`create <entity>`, `import <command>`) are a parent `CommandModule` that registers its child commands itself via `yargs.command(...)` inside its own `builder`, plus `.demandCommand().strict()`.

## Command registry

`commands/index.ts` collects every top-level command into one `COMMANDS` array, which `cli.ts` passes to `.command(COMMANDS)` in a single call.
