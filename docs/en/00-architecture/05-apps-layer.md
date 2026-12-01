# Apps Layer

`utils/*App.ts` holds all the business logic, one file per command. The contract is the same for every one:

```ts
const xApp =
  async ({} /* options from XAppOption */ : XAppOption): Promise<void> => {
    try {
      // ...
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
    }
  };

export default xApp;
```

## Rules of this layer

- **Knows nothing about yargs** — takes only a typed options object, nothing about `argv`.
- **Catches its own errors** — a `try/catch` inside, the error is printed via `console.error`, nothing propagates back out to the `handler`. The exception is expected validation failures raised via `errorThrower`, which still land in the same `catch`.
- **Console output** — through `KITPLUGIN.chalk`: green for success, yellow for warnings/info, a red background for an error banner. `console.log/info/warn/error` are used by meaning, without strict leveling.

## Composition between Apps

After creating the files, `createComponentApp` asks via `askConfirm` (`utils/helpers/readlinePrompts.ts`) whether to also wire up the stylesheet, and on a yes it lazily imports `injectComponentStyleApp` — the same way `commands/` lazily imports `utils/`, so App modules aren't statically coupled when most runs don't need it.
