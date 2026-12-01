# Project Structure

CLI состоит из четырёх слоёв с чёткой зоной ответственности каждого — это и есть архитектура `src/bin/`.

```text
src/bin/
├── cli.ts                 — точка входа CLI
├── commands/              — CLI-слой: yargs-команды (command/describe/builder/handler)
│   ├── create/
│   │   ├── index.ts       — родительская команда `create <entity>`
│   │   ├── component.ts
│   │   └── archive.ts
│   ├── import/
│   │   ├── index.ts       — родительская команда `import <command>`
│   │   └── styles.ts
│   ├── base64Converter.ts
│   ├── imagemin.ts
│   └── index.ts           — реестр всех команд (COMMANDS)
├── config/
│   └── config.ts          — KITSYS / KITPLUGIN / KITCONFIG + общие хелперы
├── utils/                 — бизнес-логика команд (`*App.ts`)
│   └── helpers/
│       └── readlinePrompts.ts
├── options/
│   └── global.ts          — глобальные опции (`-p`/`--path`)
├── @types/                — типы опций команд и конфига
└── declarations.d.ts      — ambient-типы для нетипизированных библиотек
```

## Зоны ответственности

- **`commands/`** — только разбор аргументов и описание команды для yargs; сам `handler` тонкий и делегирует работу в `utils/`.
- **`utils/`** — вся бизнес-логика, один файл = одна команда, ничего не знает про yargs/argv.
- **`config/`** — три шины конфигурации, подробнее в [Config Layer](./03-config-layer.md).
- **`@types/`** — типы опций (`<Command>AppOption`), которые проходят путь от `builder` до `utils/*App.ts`.

Каждый слой подробно разобран в следующих страницах.
