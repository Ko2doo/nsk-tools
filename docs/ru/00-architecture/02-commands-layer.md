# Commands Layer

Каждый файл в `commands/` — это `yargs.CommandModule` с четырьмя полями: `command`, `describe`, `builder`, `handler`.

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

## Правила слоя

- **`builder`** описывает флаги/позиционные аргументы и их валидацию (`choices`, `demandOption`, `coerce`) — никакой бизнес-логики.
- **`handler`** ничего не делает сам: он лениво (`await import(...)`) подгружает соответствующий `utils/*App.ts` и передаёт туда уже типизированные `argv`. Ленивый импорт — чтобы при вызове одной команды не тянуть код всех остальных.
- **Вложенные команды** (`create <entity>`, `import <command>`) — это родительский `CommandModule`, который сам регистрирует команды-потомки через `yargs.command(...)` в своём `builder`, плюс `.demandCommand().strict()`.

## Реестр команд

`commands/index.ts` собирает все команды верхнего уровня в один массив `COMMANDS`, который `cli.ts` передаёт в `.command(COMMANDS)` одним вызовом.
