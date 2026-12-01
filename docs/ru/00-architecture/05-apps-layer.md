# Apps Layer

`utils/*App.ts` — вся бизнес-логика, один файл = одна команда. Контракт одинаковый для всех:

```ts
const xApp =
  async ({} /* опции из XAppOption */ : XAppOption): Promise<void> => {
    try {
      // ...
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
    }
  };

export default xApp;
```

## Правила слоя

- **Не знает про yargs** — принимает только типизированный объект опций, ничего про `argv`.
- **Сам ловит свои ошибки** — `try/catch` внутри, ошибка печатается через `console.error`, наружу (в `handler`) ничего не прокидывается. Исключение — ожидаемые проверки через `errorThrower`, которые всё равно попадают в тот же `catch`.
- **Вывод в консоль** — через `KITPLUGIN.chalk`: зелёный — успех, жёлтый — предупреждение/инфо, красный фон — заголовок ошибки. `console.log/info/warn/error` используются по смыслу, без строгого левелинга.

## Композиция между App

`createComponentApp` после создания файлов спрашивает через `askConfirm` (`utils/helpers/readlinePrompts.ts`), подключить ли стили, и при согласии лениво импортирует `injectComponentStyleApp` — так же, как `commands/` лениво импортирует `utils/`, чтобы не создавать статическую связность между App-модулями, которая не нужна в большинстве запусков.
