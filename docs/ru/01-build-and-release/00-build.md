# Build

`build.mjs` — сборка через `esbuild`, запускается как `npm run build`.

```ts
await build({
  entryPoints: ['src/bin/cli.ts'],
  bundle: true,
  minify: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  outfile: 'bin/cli.js',
  external: Object.keys(dependencies), // из package.json
});
```

## Что важно

- **`external: Object.keys(dependencies)`** — зависимости из `package.json` остаются обычными `node_modules`-импортами в `bin/cli.js`, бандлится только собственный TS-код проекта.
- **Без тайпчека** — `esbuild` только транспилирует и бандлит, типы не проверяет. Проверка типов — отдельный шаг: `npm run type-check` (`tsc --noEmit`, по `tsconfig.json`), и отдельный шаг в CI (`.github/workflows/publish.yml`).
- **`package.json` → `"files": ["bin/"]`** — в npm-пакет уходит только собранный `bin/cli.js`, исходники `src/` не публикуются.

```bash
npm run build
npm run type-check
```
