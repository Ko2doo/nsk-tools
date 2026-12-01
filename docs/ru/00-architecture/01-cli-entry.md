# CLI Entry

`src/bin/cli.ts` — единственная точка входа, собирает yargs-приложение и ничего больше не делает.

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

## Что здесь решается

- **Версия и описание** читаются напрямую из `package.json` (а не хардкодятся), чтобы не расходиться при релизах.
- **`COMMANDS`** — массив всех команд верхнего уровня, собранный в `commands/index.ts`.
- **`.strict(true)`** — любой незнакомый флаг или аргумент — это ошибка, а не молчаливая опечатка пользователя.
- **`'*'` команда** — если команда не передана вовсе, вместо ошибки показывается `--help`.
- **Единый `.fail()`** — весь CLI обрабатывает ошибки в одном месте: без трейса стека, с `exitCode = 1`, чтобы код возврата был пригоден для CI/скриптов.
