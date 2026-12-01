# Config Layer

`config/config.ts` is the single access point for system APIs, external libraries, and project settings. Three exports:

| Bus         | Holds                                                               |
| ----------- | ------------------------------------------------------------------- |
| `KITSYS`    | Node APIs: `fs`, `fsPromises`, `node_path`, `readline`, `__dirname` |
| `KITPLUGIN` | External libs: `chalk`, `archiver` (`zip`/`tar`), `svg64`           |
| `KITCONFIG` | Settings: `template`, `styles`, `archive`, imagemin plugin configs  |

Any `utils/*App.ts` takes only what it needs through import destructuring — Node modules and external libs aren't imported directly all over the project.

## The `createStyleConfig` factory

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

Today it's only used for `.scss` (`KITCONFIG.styles`), but the logic lives in a factory — adding a second preprocessor won't need any change in the calling code (`injectComponentStyleApp.ts`), just a new `createStyleConfig(...)` call.

## Shared helpers

- **`errorThrower(msg)`** — normalizes `Error | string | unknown` into a single thrown `Error`; used instead of a plain `throw` across every `utils/*App.ts`.
- **`CREATE_FILES(collection, dir_path)`** — creates empty scaffold files from a list of names, in parallel.
- **`CREATE_ARCHIVE(archiveCollection, mode, path)`** — finds the matching `ArchiveOptions` by `mode`, streams the archive to `<PROJECT_ROOT>/archives/<name>-<timestamp>.<ext>`.
- **`PROJECT_ROOT`** = `process.cwd()` — archives always land relative to the current working directory, not the command's `--path` target.
