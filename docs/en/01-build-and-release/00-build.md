# Build

`build.mjs` builds the project with `esbuild`, run as `npm run build`.

```ts
await build({
  entryPoints: ['src/bin/cli.ts'],
  bundle: true,
  minify: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  outfile: 'bin/cli.js',
  external: Object.keys(dependencies), // from package.json
});
```

## What matters here

- **`external: Object.keys(dependencies)`** — dependencies from `package.json` stay as plain `node_modules` imports in `bin/cli.js`; only the project's own TS source gets bundled.
- **No type-checking** — `esbuild` only transpiles and bundles, it doesn't check types. Type-checking is a separate step: `npm run type-check` (`tsc --noEmit`, per `tsconfig.json`), and its own step in CI (`.github/workflows/publish.yml`).
- **`package.json` → `"files": ["bin/"]`** — only the built `bin/cli.js` ships in the npm package, `src/` is never published.

```bash
npm run build
npm run type-check
```
