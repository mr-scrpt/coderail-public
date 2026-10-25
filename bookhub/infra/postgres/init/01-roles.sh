#!/usr/bin/env bash
# Cluster roles and the library database (D103). Executed by the postgres image once, on an empty volume.
# Privileges inside the database are in database-grants.sql: the test harness runs the same file on every run database.
set -euo pipefail

# Passwords are passed as psql variables and substituted as literals (:'var'), not as shell text in SQL.
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
  -v migrator_password="$LIBRARY_MIGRATOR_DB_PASSWORD" \
  -v app_password="$LIBRARY_APP_DB_PASSWORD" <<'SQL'
CREATE ROLE library_migrator LOGIN CREATEDB PASSWORD :'migrator_password';
CREATE ROLE library_readwrite NOLOGIN;
CREATE ROLE library_app LOGIN PASSWORD :'app_password';
GRANT library_readwrite TO library_app;
CREATE DATABASE library OWNER library_migrator;
SQL

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname library \
  --file /opt/bookhub/database-grants.sql
