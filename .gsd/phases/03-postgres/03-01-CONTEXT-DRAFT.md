---
id: S01
milestone: M003
status: draft
---

# S01: Пакеты без знания продукта — Context (draft)

## Решено в обсуждении (черновик)

- Раскладка настроек — фундамент, делается первой, в S01 (решение человека).
- Как в референсах (eshop, GitLab, Nomulus, client-go), не как в eps: у каждого приложения свои настройки и свой `.env`; общего пакета настроек всех служб и общего `.env` нет.
- Паспорт проекта — пакет `packages/identity/` (`@project/identity`): `PROJECT = { name: "bookhub", errorTypeBase: "urn:bookhub:error" }` и будущая общая метаинформация проекта. Брать его могут только приложения (правило границ Nx); фундамент (`core`, `transport/http`, `persistence/*`) его не видит.
- Паспорт приложения — `apps/library/src/bootstrap/config/app-identity.constant-tuning.ts`: `APP = { name: "library" }`. Постоянная в коде, не env.
- Env приложения: `apps/library/.env.example` (в git) и `.env` (не в git); заводятся в S01. Чтение — `node --env-file-if-exists=.env`; переменная из команды главнее файла (smoke остаётся `PORT=0`). Одна zod-схема приложения, одно место чтения env.
- Имена переменных env знает только приложение; пакеты получают готовые значения при подключении (`register({ url, errorDomain })`, настройка transport-http с `errorDomain`, `errorTypeBase`), как client-go `rest.Config`. Пакеты env не читают.
- Своё у модуля — постоянные внутри модуля (`loan.constant-tuning.ts`).
- Переименование `@bookhub/*` → `@project/*`, включая приложение (`@project/library`); папки остаются вложенными по ответственности (`packages/transport/http/` → `@project/transport-http`).
- Критерий «нет знания продукта»: в фундаменте нет значений `"bookhub"`, `urn:bookhub:error`; паспорт `packages/identity` под проверку не попадает.
- Правило раскладки записывается в `docs/architecture.md` §7 в S01 (перенос из S06 для этой части).

## Открыто

- Объём S01 (A–E + раскладка + `.env` + паспорт + переименование + §7): один слайс или делить.
