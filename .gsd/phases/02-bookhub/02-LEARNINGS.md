---
phase: 02-bookhub
phase_name: Монорепозиторий bookhub
project: coderail
generated: 2026-10-22T00:00:00Z
counts:
  decisions: 4
  lessons: 3
  patterns: 2
  surprises: 2
missing_artifacts: []
---

### Decisions

- «Ни один файл не переезжает дважды» относится к M003–M006; внутри M002 shared/ переезжает дважды (S01 целиком, S02 по пакетам), чтобы у падения smoke была одна причина.
  Source: 02-01-SUMMARY.md/Key decisions
- Проекты Nx выводятся из package.json рабочих областей (без project.json); метки и тип в поле "nx"; корневой package.json без scripts, команды живут в apps/library.
  Source: 02-03-SUMMARY.md/Provides
- Постоянные примеры нарушений — каталог на правило (дерево + expected.txt + свой бегун) и для check-imports, и для границ Nx.
  Source: 02-02-SUMMARY.md/What Happened; 02-03-SUMMARY.md/Provides
- Генератор блоков README и проверка путей в документах живут в @bookhub/library рядом с check-workspace.
  Source: 02-04-SUMMARY.md/Key decisions

### Lessons

- @nx/enforce-module-boundaries берёт корень рабочей области из process.cwd(); вне bookhub правило молча пропускается. Пакет без exports/main правило не видит.
  Source: 02-03-SUMMARY.md/Known limitations
- Приёмку с чистого листа нужно дополнительно гонять на дереве HEAD (git archive): неотслеживаемые файлы дают ложно зелёный прогон.
  Source: 02-04-SUMMARY.md/Key decisions
- pnpm 12 сам пишет себя в pnpm-lock.yaml (packageManagerDependencies); это норма.
  Source: 02-01-SUMMARY.md/Key decisions

### Patterns

- На каждое запрещающее правило — постоянный пример нарушения с точным ожидаемым выводом, отдельная команда, лог smoke не меняется.
  Source: 02-02-SUMMARY.md/What Happened
- Списки и счёт в README генерируются из живого дерева и лога, а проверка сверяет их с генератором.
  Source: 02-04-SUMMARY.md/One-liner

### Surprises

- smoke-diff с эталонным логом перестал годиться после деления на пакеты (нумерация машинерии, счёт файлов, пути стека); сверка сделана вручную.
  Source: 02-02-SUMMARY.md/Known limitations
- Команды в .gsd/PREFERENCES.md остались на nest-library после переименования.
  Source: 02-VALIDATION.md/Slice Delivery Audit
