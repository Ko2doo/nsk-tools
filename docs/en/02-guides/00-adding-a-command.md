# Adding a Command

A file checklist for a new command `foo` (following the existing commands).

1. **Option type** — `src/bin/@types/foo.ts`:
   ```ts
   export interface FooAppOption {
     // ...
   }
   ```
2. **Business logic** — `src/bin/utils/fooApp.ts`, a default-exported `async (opts: FooAppOption): Promise<void>` with its own `try/catch` (see [Apps Layer](../00-architecture/05-apps-layer.md)).
3. **CLI module** — `src/bin/commands/foo.ts`, exporting `command`/`describe`/`builder`/`handler`; `handler` lazily imports `utils/fooApp.js` (see [Commands Layer](../00-architecture/02-commands-layer.md)).
4. **Registration**:
   - a top-level command → add it to the `COMMANDS` array in `src/bin/commands/index.ts`;
   - a subcommand (`create foo`, `import foo`) → register it in the parent's `builder` (`commands/create/index.ts` or `commands/import/index.ts`) via `.command(foo)`.
5. **Documentation** — add the command to `README.md` and `README.ru.md` (the "Commands" section).
6. **Check**:
   ```bash
   npm run type-check
   npm run dev -- foo --help
   ```

Building (`npm run build`) isn't required during development — `npm run dev` runs `src/bin/cli.ts` directly through `tsx`.
