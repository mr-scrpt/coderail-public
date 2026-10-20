# T01: 05-perestroyka-etalona-pod-soglasovannuyu-arhitekturu 01

**Slice:** S05 — **Milestone:** M001
Status: complete

## Description

Сквозной срез новой формы: `POST /books` работает от запроса до памяти и обратно, пройдя все слои и все виды файлов пишущей стороны, вместе со сборкой приложения на конфиге из окружения.

Цель фазы (дословно из `ROADMAP.md`, раздел `### Phase 5`): перестроить `nest-library/` под контракт `docs/architecture.md`. Этот план доказывает форму на одном пути, прежде чем её размножать на остальные маршруты и на модуль `loan`.

Purpose: если форма не сходится — выясниться это должно на одном маршруте и одном коммите, а не после того, как по ней написаны пятьдесят файлов.
Output: четыре файла сборки, четырнадцать файлов видов модуля `book` на пишущей стороне, прогон на одном случае и механические проверки каталога видов, направления импортов и конфигурации.

## Must-Haves

- [ ] "POST /books возвращает 201 и тело с id, title, author, пройдя контроллер, маппер запроса, сценарий записи, пишущий порт, адаптер на памяти и маппер ответа (D-01, D-02, D-03)"
- [ ] "Приложение не поднимается без переменной окружения PORT: запуск без неё завершается ненулевым кодом и называет пропущенную переменную, а не подставляет значение молча (D-07)"
- [ ] "Порт сервера приходит из окружения через токен внедрения, хост и таймаут остановки — из файла констант; литерала порта и литерала хоста по месту вызова в исходниках нет (D-07)"
- [ ] "Каждый файл слоёв назван <имя>.<вид>.ts и принадлежит ровно одному виду каталога; файлов вне каталога и вне списка исключений в src нет (D-06)"
- [ ] "application не импортирует infrastructure и bootstrap, domain не импортирует ни один файл проекта, на infrastructure не ссылается никто кроме файлов модулей (D-01)"
- [ ] "Форма записи хранилища не упоминается за пределами папки infrastructure своего модуля (D-03)"

## Files

- `nest-library/package.json`
- `nest-library/package-lock.json`
- `nest-library/src/main.ts`
- `nest-library/src/app.ts`
- `nest-library/src/app.module.ts`
- `nest-library/src/bootstrap/config/env.schema-config.ts`
- `nest-library/src/bootstrap/config/app-config.constant-token.ts`
- `nest-library/src/bootstrap/config/app-config.module-config.ts`
- `nest-library/src/bootstrap/config/server.constant-tuning.ts`
- `nest-library/src/modules/book/book.module.ts`
- `nest-library/src/modules/book/domain/book.entity.ts`
- `nest-library/src/modules/book/application/create-book.command.ts`
- `nest-library/src/modules/book/application/created-book.outcome.ts`
- `nest-library/src/modules/book/application/create-book.mutation.ts`
- `nest-library/src/modules/book/application/book.port-mutation.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.record.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book-table.constant-token.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.mapper-persistence.ts`
- `nest-library/src/modules/book/infrastructure/persistence/memory-book.repository-mutation.ts`
- `nest-library/src/modules/book/infrastructure/http/create-book.dto-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.dto-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-request.ts`
- `nest-library/src/modules/book/infrastructure/http/book.mapper-response.ts`
- `nest-library/src/modules/book/infrastructure/http/book.controller.ts`
- `nest-library/test/smoke.ts`
