---
status: testing
phase: 03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka
source: [03-VERIFICATION.md]
started: 2026-10-05T13:02:41Z
updated: 2026-10-05T13:02:41Z
---

## Current Test

number: 1
name: Решение человека по записке spike (RESULT-04, выход из milestone 1)
expected: |
  Прочитать docs/spike-result.md целиком (включая раздел 11 «Рекомендация») и вписать в раздел 12 «Решение человека» дословный ответ с датой: строить дальше / менять формат правил иначе / поступить иначе — целиком или по отдельным правилам; плюс судьбу spike/ (удалить/архивировать, что перенести в docs/).
  Раздел 12 перестаёт содержать маркер `ОЖИДАЕТ РЕШЕНИЯ ЧЕЛОВЕКА` и содержит слова человека с датой; записка после этого не редактируется.
awaiting: user response

## Tests

### 1. Решение человека по записке spike (RESULT-04, выход из milestone 1)
expected: Раздел 12 docs/spike-result.md содержит дословное решение человека с датой (строить дальше / менять формат правил иначе / поступить иначе — целиком или по правилам) и судьбу spike/; маркера `ОЖИДАЕТ РЕШЕНИЯ ЧЕЛОВЕКА` в разделе больше нет. Почему человек: RESULT-04 и закрытие milestone 1 по определению требуют настоящих слов человека (D-20, ТЗ инвариант 9); оба must_have плана 03-05 помечены `verification: backstop`.
result: [pending]

## Summary

total: 1
passed: 0
issues: 0
pending: 1
skipped: 0
blocked: 0

## Gaps
