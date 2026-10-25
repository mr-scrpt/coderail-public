---
id: T01
parent: S05
milestone: M003
key_files:
  - bookhub/compose.yaml
  - bookhub/docker/postgres/init/01-roles.sh
  - bookhub/docker/postgres/database-grants.sql
  - bookhub/.env.example
key_decisions:
  - Образы закреплены точными тегами postgres:18.6 (последний существующий 18.x) и alpine/socat:1.8.1.3, оба проверены через docker manifest inspect
  - Том postgres-data смонтирован на /var/lib/postgresql: с версии 18 образ хранит данные в /var/lib/postgresql/18/docker
  - database-grants.sql дополнен GRANT … ON ALL TABLES/SEQUENCES рядом с default privileges, как в Nomulus: файл идемпотентен и не зависит от того, выполнен он до миграций или после
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: bookhub/compose.yaml поднимает postgres:18.6 с ролями library_migrator, library_readwrite и library_app, создаёт базу library с правами из database-grants.sql и пробрасывает порт 127.0.0.1:5432 сервисом postgres-host (alpine/socat:1.8.1.3) в профилях native и debug

**bookhub/compose.yaml поднимает postgres:18.6 с ролями library_migrator, library_readwrite и library_app, создаёт базу library с правами из database-grants.sql и пробрасывает порт 127.0.0.1:5432 сервисом postgres-host (alpine/socat:1.8.1.3) в профилях native и debug**

## What Happened

Новая попытка после восстановления: пользователь mr теперь в группе docker, `docker info` проходит (server 29.9.2), так что предусловие выполнено и обходы не понадобились.

Версии образов проверены через Docker Hub и `docker manifest inspect`. postgres: последний выпуск 18.x — 18.6 (18.5 и 18.7 не существуют). alpine/socat: 1.8.1.3.

Созданы файлы (пути от bookhub/):
- compose.yaml (name: bookhub). Сервис postgres без портов. Тома: именованный postgres-data, init только на чтение (./docker/postgres/init → /docker-entrypoint-initdb.d) и database-grants.sql только на чтение (→ /opt/bookhub/database-grants.sql). Три пароля в форме ${VAR:?set it in bookhub/.env}. Healthcheck pg_isready с постоянными interval 2s, timeout 5s и retries 30. Сервис postgres-host в профилях native и debug: socat, порт 127.0.0.1:5432:5432, depends_on postgres с service_healthy, рядом комментарий D105 о том, почему порт даёт отдельный сервис.
- docker/postgres/init/01-roles.sh: исполняемый, set -euo pipefail, psql -v ON_ERROR_STOP=1. Пароли передаются через `psql -v` и `:'var'` в heredoc с кавычками, без подстановки shell в SQL. Создаёт роли library_migrator (LOGIN CREATEDB), library_readwrite (NOLOGIN) и library_app (LOGIN, член library_readwrite), выполняет `CREATE DATABASE library OWNER library_migrator`, затем database-grants.sql в базе library.
- docker/postgres/database-grants.sql: файл без переменных psql по образцу Nomulus initialize_roles.sql. REVOKE ALL ON SCHEMA public FROM PUBLIC; ALTER SCHEMA public OWNER TO library_migrator; USAGE на public; default privileges FOR ROLE library_migrator (SELECT, INSERT, UPDATE, DELETE на таблицы, USAGE и SELECT на последовательности); CREATE SCHEMA IF NOT EXISTS drizzle AUTHORIZATION library_migrator, USAGE на drizzle и default SELECT на её таблицы. Права CREATE роли library_readwrite не выдаются.
- .env.example без значений, с комментариями из плана.
- Локальный bookhub/.env вне git, права 600: случайные пароли из `openssl rand -hex 24`, DATABASE_URL и MIGRATION_DATABASE_URL на 127.0.0.1:5432.

Проверки:
- `docker compose config` проходит. С `--env-file /dev/null` compose падает с «required variable … is missing a value: set it in bookhub/.env».
- `--profile native up -d --wait` за ~18 с поднимает оба сервиса до healthy. В журнале init все команды файла прав выполнены без ERROR.
- library_app входит в library, а `create table` от его имени даёт «permission denied for schema public».
- Путь обвязки тестов (D104): library_migrator создал новую базу и дважды выполнил на ней database-grants.sql. Оба раза без ошибок, включая ALTER SCHEMA public OWNER от владельца базы, поэтому файл править не пришлось. Таблицы, которые создал migrator, library_app читает и пишет, в drizzle.* только читает, схему создать не может.
- С машины адреса DATABASE_URL и MIGRATION_DATABASE_URL из .env входят через 127.0.0.1:5432 как library_app и library_migrator.
- `npx nx exec` при снятых в окружении DATABASE_URL и MIGRATION_DATABASE_URL печатает «present». Контроль: без bookhub/.env та же команда печатает «missing». Значит, Nx загружает .env корня рабочего пространства в задачу, и раскладка D103 подтверждена.
- `git check-ignore bookhub/.env` срабатывает по правилу .gitignore:72, а .env.example не игнорируется.

Контейнеры оставлены запущенными для T02, T03 и T05.

## Verification

Выполнены по одной все части проверки из плана: compose config; отказ без паролей; запуск профиля native с --wait; select 1 от library_app; отказ create table от library_app. Дополнительно проверены: путь файла прав от library_migrator на новой базе, вход с машины по адресам из .env через 127.0.0.1:5432 и загрузка bookhub/.env в задачи Nx (с отрицательным контролем).

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `cd bookhub && docker compose config --quiet` | 0 | pass | 32ms |
| 2 | `cd bookhub && ! docker compose --env-file /dev/null config --quiet` | 0 | pass | 21ms |
| 3 | `cd bookhub && docker compose --profile native up -d --wait` | 0 | pass | 17705ms |
| 4 | `cd bookhub && docker compose exec -T postgres psql -U library_app -d library -c 'select 1'` | 0 | pass | 58ms |
| 5 | `cd bookhub && ! docker compose exec -T postgres psql -U library_app -d library -v ON_ERROR_STOP=1 -c 'create table probe(i int)'` | 0 | pass | 57ms |
| 6 | `cd bookhub && env -u DATABASE_URL -u MIGRATION_DATABASE_URL npx nx exec --projects=@apps/library --skip-nx-cache -- node -e "console.log('DATABASE_URL', process.env.DATABASE_URL ? 'present' : 'missing'); console.log('MIGRATION_DATABASE_URL', process.env.MIGRATION_DATABASE_URL ? 'present' : 'missing')"` | 0 | pass | 548ms |

## Deviations

В healthcheck к `pg_isready -U postgres -d library` из плана добавлен `-h 127.0.0.1`. Причина: во время инициализации образ запускает временный сервер с listen_addresses='', и проверка через сокет признала бы базу здоровой до того, как 01-roles.sh создаст роли и базу library, так что `up --wait` и следующий psql попали бы в гонку. Это местная подстройка без смены замысла плана, сделана в автономном режиме без слова человека и записана здесь. Файл database-grants.sql по сравнению с перечнем плана дополнен строками GRANT … ON ALL TABLES/SEQUENCES IN SCHEMA (как в образце Nomulus) для идемпотентности; новых прав сверх плана роли не получают.

## Known Issues

Нет. Контейнеры bookhub-postgres-1 и bookhub-postgres-host-1 оставлены запущенными для T02, T03 и T05; остановить их можно командой `docker compose --profile native down`, а с флагом `-v` будет удалён и том.

## Files Created/Modified

- `bookhub/compose.yaml`
- `bookhub/docker/postgres/init/01-roles.sh`
- `bookhub/docker/postgres/database-grants.sql`
- `bookhub/.env.example`
<!-- gsd:state-version=567:1 -->
