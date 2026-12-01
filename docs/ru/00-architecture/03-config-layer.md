# Config Layer

`config/config.ts` — единая точка доступа к системным API, внешним библиотекам и настройкам проекта. Три экспорта:

| Шина        | Содержит                                                              |
| ----------- | --------------------------------------------------------------------- |
| `KITSYS`    | Node API: `fs`, `fsPromises`, `node_path`, `readline`, `__dirname`    |
| `KITPLUGIN` | Внешние либы: `chalk`, `archiver` (`zip`/`tar`), `svg64`              |
| `KITCONFIG` | Настройки: `template`, `styles`, `archive`, конфиги imagemin-плагинов |

Любой `utils/*App.ts` берёт только то, что ему нужно, через деструктуризацию импорта — Node-модули и внешние либы не импортируются напрямую по всему проекту.

## Фабрика `createStyleConfig`

```ts
function createStyleConfig(
  extension: string,
  component_path: string,
  include_in: string,
): StyleConfig {
  return {
    extension,
    component_path,
    include_in,
    component_stylesheet: (dir_path, value) =>
      KITSYS.node_path.join(dir_path, `_${value}${extension}`),
    import_stylesheet: (value) =>
      `\n@use '../../views/components/${value}/_${value}${extension}';\n`,
  };
}
```

Сегодня используется только для `.scss` (`KITCONFIG.styles`), но логика вынесена в фабрику — добавить второй препроцессор не потребует правок в вызывающем коде (`injectComponentStyleApp.ts`), только новый вызов `createStyleConfig(...)`.

## Общие хелперы

- **`errorThrower(msg)`** — приводит `Error | string | unknown` к одному брошенному `Error`; используется вместо прямого `throw` во всех `utils/*App.ts`.
- **`CREATE_FILES(collection, dir_path)`** — параллельно создаёт пустые файлы-заготовки по списку имён.
- **`CREATE_ARCHIVE(archiveCollection, mode, path)`** — находит нужный `ArchiveOptions` по `mode`, стримит архив в `<PROJECT_ROOT>/archives/<name>-<timestamp>.<ext>`.
- **`PROJECT_ROOT`** = `process.cwd()` — архивы всегда складываются относительно текущей директории запуска, а не `--path` команды.
