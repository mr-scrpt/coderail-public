-- Privileges of a single database (D103) modeled on initialize_roles.sql of Nomulus.
-- Without psql variables: it is executed both by the compose init script as superuser,
-- and by the test harness as library_migrator, the owner of the run database (D104).
-- Only library_migrator creates tables; library_readwrite reads and writes data but creates no objects.

REVOKE ALL ON SCHEMA public FROM PUBLIC;
ALTER SCHEMA public OWNER TO library_migrator;

GRANT USAGE ON SCHEMA public TO library_readwrite;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO library_readwrite;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO library_readwrite;
ALTER DEFAULT PRIVILEGES FOR ROLE library_migrator IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO library_readwrite;
ALTER DEFAULT PRIVILEGES FOR ROLE library_migrator IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO library_readwrite;

-- Drizzle migrations journal: the app only reads it, to find unapplied migrations at startup.
CREATE SCHEMA IF NOT EXISTS drizzle AUTHORIZATION library_migrator;
GRANT USAGE ON SCHEMA drizzle TO library_readwrite;
GRANT SELECT ON ALL TABLES IN SCHEMA drizzle TO library_readwrite;
ALTER DEFAULT PRIVILEGES FOR ROLE library_migrator IN SCHEMA drizzle
  GRANT SELECT ON TABLES TO library_readwrite;
