# Adding a Command

Чек-лист файлов для новой команды `foo` (по аналогии с существующими).

1. **Тип опций** — `src/bin/@types/foo.ts`:
   ```ts
   export interface FooAppOption {
     // ...
   }
   ```
2. **Бизнес-логика** — `src/bin/utils/fooApp.ts`, default-export `async (opts: FooAppOption): Promise<void>` со своим `try/catch` (см. [Apps Layer](../00-architecture/05-apps-layer.md)).
3. **CLI-модуль** — `src/bin/commands/foo.ts`, экспортирует `command`/`describe`/`builder`/`handler`; `handler` лениво импортирует `utils/fooApp.js` (см. [Commands Layer](../00-architecture/02-commands-layer.md)).
4. **Регистрация**:
   - команда верхнего уровня → добавить в массив `COMMANDS` в `src/bin/commands/index.ts`;
   - подкоманда (`create foo`, `import foo`) → зарегистрировать в `builder` родителя (`commands/create/index.ts` или `commands/import/index.ts`) через `.command(foo)`.
5. **Документация** — добавить команду в `README.md` и `README.ru.md` (раздел «Commands»/«Команды»).
6. **Проверка**:
   ```bash
   npm run type-check
   npm run dev -- foo --help
   ```

Собирать (`npm run build`) не обязательно во время разработки — `npm run dev` запускает `src/bin/cli.ts` напрямую через `tsx`.
