# Release

`release.mjs` — ручной процесс релиза, запускается мейнтейнером (`node release.mjs <version>`), агентом никогда (см. правило `no-shell-exec.md`).

```bash
node release.mjs 2.1.7
```

## Последовательность

1. **Preflight** — ветка должна быть `master`/`main`, рабочее дерево чистое, тег `v<version>` ещё не существует; проверяется доступность `gh` (не блокирует, но предупреждает).
2. **Build + проверка целостности** — реальный `npm run build`, затем сверка, что все пути из `bin`/`main`/`types`/`exports` действительно существуют на диске **и** попадают в `npm pack --dry-run` (одного `existsSync` недостаточно — файл может быть отфильтрован `"files"`/`.npmignore`).
3. **Подтверждение** — интерактивный `Y/n` перед любыми изменениями.
4. **Версия** — `package.json.version` обновляется на `<version>`.
5. **CHANGELOG.md** — перегенерируется из коммитов с последнего тега, по префиксу:

   | Префикс коммита     | Попадает в раздел CHANGELOG |
   | --------------------- | ------------------------------ |
   | `UPD:FIX: ...`         | Updates **и** Fixes            |
   | `UPD: ...`             | Updates                        |
   | `FIX: ...`             | Fixes                           |
   | `RELEASE:` / `REL:`   | пропускается                    |
   | всё остальное          | Other Changes                   |

6. **Git** — коммит `package.json`/`CHANGELOG.md`(`/package-lock.json`), новая ветка `release-v<version>`, тег `v<version>`, пуш ветки и тега.
7. **GitHub Release** — если `gh` доступен, создаётся реальный Release (`gh release create`) — именно он, а не пуш тега, триггерит `publish.yml` (`on: release: types: [published]`).

## `.github/workflows/publish.yml`

Единственный workflow в проекте. Срабатывает только на публикацию GitHub Release (шаг 7 выше), не на пуш тега/ветки:

1. `actions/checkout`
2. `actions/setup-node` (`lts/*`, registry `registry.npmjs.org`)
3. `npm ci`
4. `npx tsc --noEmit` — тайпчек
5. `node build.mjs` — сборка
6. `npm publish --access public` — токен берётся из секрета `NPM_TOKEN` (`environment: production`)
