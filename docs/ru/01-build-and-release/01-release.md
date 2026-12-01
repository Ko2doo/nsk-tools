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
   | ------------------- | --------------------------- |
   | `UPD:FIX: ...`      | Updates **и** Fixes         |
   | `UPD: ...`          | Updates                     |
   | `FIX: ...`          | Fixes                       |
   | `RELEASE:` / `REL:` | пропускается                |
   | всё остальное       | Other Changes               |

6. **Git** — коммит `package.json`/`CHANGELOG.md`(`/package-lock.json`), новая ветка `release-v<version>`, тег `v<version>`, пуш ветки и тега.
7. **GitHub Release** — если `gh` доступен, создаётся реальный Release (`gh release create`) — именно он, а не пуш тега, триггерит `publish.yml` (`on: release: types: [published]`).

## `.github/workflows/publish.yml`

Единственный workflow в проекте. Срабатывает только на публикацию GitHub Release (шаг 7 выше), не на пуш тега/ветки:

1. `actions/checkout`
2. `actions/setup-node` (Node `22`, registry `registry.npmjs.org`)
3. `npm install -g npm@latest` — поднимает npm до версии, которая умеет OIDC (см. ниже)
4. `npm ci`
5. `npx tsc --noEmit` — тайпчек
6. `node build.mjs` — сборка
7. `npm publish --access public`

Публикация идёт через **npm Trusted Publishing (OIDC)** — никакого `NPM_TOKEN`/`NODE_AUTH_TOKEN` в секретах нет. Job выдаёт себе OIDC-токен (`permissions: id-token: write` на уровне workflow) и обменивает его на одноразовый токен публикации — сам npm сверяет, что раннер действительно принадлежит `Ko2doo/nsk-tools`, файлу `publish.yml` и окружению `production`. Требования: npm CLI ≥ 11.5.1, Node ≥ 22.14.0 — отсюда шаг с `npm install -g npm@latest`.

Разовая настройка на стороне npmjs.com (Package → Settings → Trusted publishing → GitHub Actions): organization/user `Ko2doo`, repository `nsk-tools`, workflow filename `publish.yml`, environment name `production`, плюс явно включить прямой `npm publish` (по умолчанию для новых конфигов — только staged-режим).
