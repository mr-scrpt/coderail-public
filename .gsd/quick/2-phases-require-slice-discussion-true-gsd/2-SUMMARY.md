# Quick Task: "Включить phases.require_slice_discussion: true в .gsd/PREFERENCES.md"

**Date:** 2026-10-21
**Branch:** gsd-pi

## What Changed
- В frontmatter `.gsd/PREFERENCES.md` добавлен блок `phases: { require_slice_discussion: true }`: auto-режим останавливается перед планом каждого среза без сохранённого CONTEXT и просит `/gsd discuss` (правило `planning (require_slice_discussion) → pause for discussion` в `auto-dispatch.ts`).
- В прозе файла добавлена строка о том, зачем это включено (как в GSD Core: обсуждение перед планом среза).

## Files Modified
- .gsd/PREFERENCES.md

## Verification
- Frontmatter разобран пакетом `yaml` из gsd-pi: `phases` = `{"require_slice_discussion":true}`.
- Ключ входит в список известных ключей `phases` в `preferences-validation.ts:549-556` (строгий boolean), предупреждения о неизвестном ключе не будет.
- Код не менялся, build и smoke не запускались.
