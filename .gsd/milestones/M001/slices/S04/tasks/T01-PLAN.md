# T01: 04-etalonnyy-mini-proekt-novoy-arhitektury 01

**Slice:** S04 — **Milestone:** M001
Status: complete

## Description

Поставить скелет проекта `nest-library/` и провести через него первый маршрут целиком — от HTTP-запроса до записи в `Map` и обратно, — а затем второй маршрут того же модуля с настоящим случаем «не найдено».

Это не прототип: срез делается насовсем и остаётся костяком эталона. Всё, что в нём есть, уже окончательной формы — `AppResult` вместо исключений (D-03), `Pipeline` в `execute` (D-03), тип результата метода репозитория в отдельном файле (D-12), шапка контроллера только из `*Response` (D-16), ноль комментариев (D-10). Заглушек нет: маршрут `POST /books` действительно пишет книгу и действительно отвечает, а `GET /books/:id` действительно отвечает 404 на неизвестный идентификатор.

Purpose: проверить архитектуру целиком на одном проходе через все слои, прежде чем та же форма повторяется на втором модуле. Если `AppResult` + `Pipeline` + отдельные `*.repo-result.ts` не складываются, это видно после первого коммита, а не после десяти.
Output: собирающийся и запускающийся проект `nest-library/` с модулем `book` (два маршрута), общим слоем `src/shared/`, bootstrap и скриптом приёмки `test/smoke.ts` на три случая.

## Must-Haves

- [ ] "Проект `nest-library/` существует в корне репозитория со своим `package.json`, `tsconfig.json` и `.gitignore`; `node_modules/` и `dist/` не попадают в git (D-06)"
- [ ] "`npm --prefix nest-library run build` собирает проект строгим компилятором и кладёт выход так, что появляются `nest-library/dist/src/main.js` и `nest-library/dist/test/smoke.js` — ровно те пути, на которые смотрят скрипты `start` и `smoke` (D-06)"
- [ ] "`npm --prefix nest-library run smoke` поднимает приложение внутри процесса через `createApp()`, проходит маршруты `POST /books` и `GET /books/:id`, включая ответ 404 на неизвестную книгу, печатает строку на каждый случай и завершается ненулевым кодом при любом расхождении (D-18, D-08)"
- [ ] "Три уровня разделены: контроллер отдаёт `*Response`, сервис отдаёт `AppResult<*Dto>`, репозиторий отдаёт `Promise<*Result>` — у каждого уровня своё слово в имени типа (D-01, Specific Ideas контекста)"
- [ ] "Ошибка в сервисе — значение, а не исключение: шаги возвращают `ok(...)` или `err(...)`, и единственное место во всём проекте, где результат превращается в исключение, — функция `unwrap` в `src/shared/app-result.ts` на границе HTTP (D-03, D-17)"
- [ ] "Тело метода `execute` в каждом файле вида service — одна цепочка `Pipeline.start<Ctx>().step((ctx) => this.шаг(ctx))….run({ cmd })` в той форме, которую человек дал дословно; сами шаги — приватные методы (D-03, D-14)"
- [ ] "Тип результата каждого метода репозитория лежит в отдельном файле `*.repo-result.ts` и подключается в репозиторий через `import type` (D-01, D-12, D-13)"
- [ ] "Шапка контроллера состоит только из экспортируемых интерфейсов `*Response`, по одному на публичный метод, и у каждого публичного метода есть свой приватный маппер `to{Action}{Entity}Response` (D-02, D-16)"
- [ ] "Маппер запроса — отдельный файл с одним интерфейсом `*Request` в шапке и одной функцией `to{Action}{Entity}Command` (D-02, D-15)"
- [ ] "Шапка сервиса — только интерфейсы: экспортируемые `*Command` и DTO результата, неэкспортируемые контексты шагов `*Ctx` (D-14)"
- [ ] "Имя каждого файла слоя разбирается схемой `<имя>.<вид>.ts` функцией `kindFromFileName` из `spike/run.ts`, то есть следующая фаза сможет взять скрипт без переписывания (ТЗ §5, канонические ссылки контекста)"
- [ ] "Папка модуля плоская: все файлы книги лежат прямо в `src/book/`, общий код — в `src/shared/`; модули, bootstrap и `shared/` объявлены вне видов (D-09)"
- [ ] "Декораторы NestJS на месте: `@Controller`, `@Injectable`, `@Post`, `@Get`, `@Body`, `@Param`, `@Catch` (D-07)"
- [ ] "Ответы об ошибке переводит в HTTP один глобальный фильтр: `not-found` → 404, `conflict` → 409, тело `{ error: { kind, message } }` (D-17)"
- [ ] "Ни в одном исходном файле нет комментариев — объяснения живут только в `nest-library/README.md` (D-10)"
- [ ] "Все версии зависимостей закреплены точно, без диапазонов; NestJS — 11.x, как требует ТЗ (D-06, D-20)"
- [ ] "Исполнитель сам выполнил `npm install`, `npm run build` и `npm run smoke` и показал их вывод — проект не сдаётся непроверенным (D-20)"

## Files

- `nest-library/.gitignore`
- `nest-library/package.json`
- `nest-library/package-lock.json`
- `nest-library/tsconfig.json`
- `nest-library/src/main.ts`
- `nest-library/src/app.ts`
- `nest-library/src/app.module.ts`
- `nest-library/src/shared/app-result.ts`
- `nest-library/src/shared/pipeline.ts`
- `nest-library/src/shared/app-error.filter.ts`
- `nest-library/src/book/book.entity.ts`
- `nest-library/src/book/insert-book.repo-result.ts`
- `nest-library/src/book/find-book-by-id.repo-result.ts`
- `nest-library/src/book/book.repository.ts`
- `nest-library/src/book/create-book.service.ts`
- `nest-library/src/book/get-book.service.ts`
- `nest-library/src/book/create-book.mapper.ts`
- `nest-library/src/book/get-book.mapper.ts`
- `nest-library/src/book/book.controller.ts`
- `nest-library/src/book/book.module.ts`
- `nest-library/test/smoke.ts`
