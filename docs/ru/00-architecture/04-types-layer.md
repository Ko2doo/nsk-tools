# Types Layer

Один файл `@types/<command>.ts` = один тип опций команды, вида `<Command>AppOption`. Он проходит без изменений через весь путь:

```text
builder (yargs.option/positional)
  → ArgumentsCamelCase<XAppOption>  (handler)
  → XApp({ ...опции }: XAppOption)   (utils/*App.ts)
```

| Файл                        | Тип                                                                             | Используется в                                                           |
| --------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `@types/component.ts`       | `ComponentAppOption`                                                            | `create component`                                                       |
| `@types/archive.ts`         | `ArchiveAppOption`                                                              | `create archive`                                                         |
| `@types/styles.ts`          | `InjectStyleAppOption`                                                          | `import style`                                                           |
| `@types/base64Converter.ts` | `Base64ConverterAppOption`                                                      | `base64Converter`                                                        |
| `@types/imagemin.ts`        | `ImageminAppOption`                                                             | `imagemin`                                                               |
| `@types/config.ts`          | `KitSys`, `KitPlugin`, `KitConfig`, `ArchiveMode`, `ArchiveItem`, `StyleConfig` | `config/config.ts` и любой `utils/*App.ts`, которому нужна форма конфига |
| `@types/packageJson.ts`     | `PackageJson`                                                                   | `cli.ts` (версия/описание)                                               |

## `declarations.d.ts`

Ambient-модули для пакетов `imagemin-*`, которые не поставляют собственных типов (`imagemin-svgo`, `imagemin-webp`, `imagemin-jpegtran`, `imagemin-pngquant`) — без этого файла `tsc` не компилируется из-за отсутствующих деклараций.
