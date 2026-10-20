---
phase: 01
phase_name: Migration
project: coderail-pi
generated: 2026-10-20T00:00:00Z
counts:
  decisions: 2
  lessons: 2
  patterns: 1
  surprises: 1
missing_artifacts: []
---

### Decisions
- Пакет @typesafe-ai/sdk@0.6.0 одобрен человеком на checkpoint несмотря на вердикт SUS; пороги 0.7/0.3 держатся в одном месте (verdicts.ts).
  Source: 01-01-SUMMARY.md/Key decisions
- CR-01 починен полем Rule.dontIsClause, а не буквальным условием из ревью — иначе регрессировал бы CTL-FM_dont.
  Source: 01-02-SUMMARY.md/Key decisions

### Lessons
- Корпусный гейт дедупликации ловит побайтовые совпадения файлов после замены имени сущности; такие файлы нужно разводить по форме.
  Source: 01-02-SUMMARY.md/Key decisions
- Буквальный <verify> плана — источник истины, а не проза описания; BRE-регэкспы с незаэкранированным `$` ломают гейты (использовать grep -qF).
  Source: 01-01-SUMMARY.md/Key decisions

### Patterns
- Сквозной тонкий срез (tracer) против реального сервиса до расширения корпуса; офлайн-вердикты на уже оплаченных данных.
  Source: 01-03-SUMMARY.md/Provides

### Surprises
- Дубликат book.controller.ts/genre.controller.ts из фазы 1 обнаружен только корпусным гейтом фазы 2.
  Source: 01-02-SUMMARY.md/Key decisions
