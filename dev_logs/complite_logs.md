## [x] 2026-12-01 11:59 — Система dev_logs и лимит контекста сессии

Написаны хуки `context.mjs`/`lib.mjs` (лимит контекста 200k/400k/600k с подсказкой прогнать `/savelogs`), команды `/savelogs` и `/updatelogs`, правило `.claude/rules/dev-logs.md` и стандарт `doc-standarts/dev-logs-standard.md`. Задачи ведутся в едином `dev_logs/dev_logs.md`, выполненные — в `dev_logs/complite_logs.md`, без разделения по типу задач.

## [x] 2026-12-01 11:59 — CLAUDE.md в корне проекта

Создан `CLAUDE.md` с инструкцией читать `dev_logs/dev_logs.md` в начале сессии, со ссылкой на правило и стандарт логов.

## [x] 2026-12-01 11:59 — Хуки разрешённых/запрещённых команд

Написаны `.claude/hooks/no-exec.mjs` и правило `.claude/rules/no-shell-exec.md`: гейтинг опасных git/npm/gh команд под реальный стек проекта (только npm, без docker/yarn/pnpm/eslint/stylelint), `tsc` добавлен в белый список `npx` (используется для type-check). `permissions.allow/ask` в `.claude/settings.json` настроены аналогично.

## [x] 2026-12-01 11:59 — Двухуровневый гейтинг git/gh команд (deny/ask)

`no-exec.mjs` разделён на `deny` (никогда не выполняется агентом, даже с одобрением: `git push/commit/tag`, `gh release`) и `ask` (можно после явного одобрения: `git reset/revert/restore/clean/rebase`, удаление ветки, npm install-группа). `.claude/settings.json` и `.claude/rules/no-shell-exec.md` обновлены соответственно. Закреплена конвенция: агент только отдаёт готовую команду коммита (однострочник или heredoc с `EOF`), без `Co-Authored-By`/упоминания Claude — коммитит пользователь сам.

## [x] 2026-12-01 11:59 — Двуязычная документация архитектуры (docs/ru, docs/en)

По формату gulp-nunjucks-starter-kit (нумерованные папки, H1 на английском, тело на языке файла, без лишней философии/прозы) описана архитектура `src/bin/`: CLI Entry, Commands/Config/Types/Apps Layers, Build, Release, гайд по добавлению новой команды. 9 страниц × 2 языка. В `README.md`/`README.ru.md` добавлена секция «Documentation»/«Документация» со ссылками.
