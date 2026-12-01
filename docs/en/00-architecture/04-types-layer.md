# Types Layer

One `@types/<command>.ts` file = one command option type, named `<Command>AppOption`. It flows unchanged through the whole path:

```text
builder (yargs.option/positional)
  → ArgumentsCamelCase<XAppOption>  (handler)
  → XApp({ ...options }: XAppOption) (utils/*App.ts)
```

| File                        | Type                                                                            | Used by                                                                 |
| --------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `@types/component.ts`       | `ComponentAppOption`                                                            | `create component`                                                      |
| `@types/archive.ts`         | `ArchiveAppOption`                                                              | `create archive`                                                        |
| `@types/styles.ts`          | `InjectStyleAppOption`                                                          | `import style`                                                          |
| `@types/base64Converter.ts` | `Base64ConverterAppOption`                                                      | `base64Converter`                                                       |
| `@types/imagemin.ts`        | `ImageminAppOption`                                                             | `imagemin`                                                              |
| `@types/config.ts`          | `KitSys`, `KitPlugin`, `KitConfig`, `ArchiveMode`, `ArchiveItem`, `StyleConfig` | `config/config.ts`, and any `utils/*App.ts` that needs the config shape |
| `@types/packageJson.ts`     | `PackageJson`                                                                   | `cli.ts` (version/description)                                          |

## `declarations.d.ts`

Ambient module declarations for the `imagemin-*` packages that ship without their own types (`imagemin-svgo`, `imagemin-webp`, `imagemin-jpegtran`, `imagemin-pngquant`) — without this file `tsc` fails to compile over the missing declarations.
