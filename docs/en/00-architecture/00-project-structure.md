# Project Structure

The CLI is made of four layers, each with a clear responsibility — that's the architecture of `src/bin/`.

```text
src/bin/
├── cli.ts                 — CLI entry point
├── commands/              — CLI layer: yargs commands (command/describe/builder/handler)
│   ├── create/
│   │   ├── index.ts       — parent command `create <entity>`
│   │   ├── component.ts
│   │   └── archive.ts
│   ├── import/
│   │   ├── index.ts       — parent command `import <command>`
│   │   └── styles.ts
│   ├── base64Converter.ts
│   ├── imagemin.ts
│   └── index.ts           — registry of all commands (COMMANDS)
├── config/
│   └── config.ts          — KITSYS / KITPLUGIN / KITCONFIG + shared helpers
├── utils/                 — command business logic (`*App.ts`)
│   └── helpers/
│       └── readlinePrompts.ts
├── options/
│   └── global.ts          — global options (`-p`/`--path`)
├── @types/                — option and config types
└── declarations.d.ts      — ambient types for untyped libraries
```

## Areas of responsibility

- **`commands/`** — only argument parsing and command description for yargs; the `handler` itself is thin and delegates the work to `utils/`.
- **`utils/`** — all business logic, one file per command, knows nothing about yargs/argv.
- **`config/`** — three configuration buses, covered in detail in [Config Layer](./03-config-layer.md).
- **`@types/`** — option types (`<Command>AppOption`) that flow from `builder` all the way to `utils/*App.ts`.

Each layer is covered in detail on the following pages.
