import "reflect-metadata";
import { PROJECT } from "@packages/identity";
import { MemoryStore } from "@packages/persistence-memory";
import type { MemoryPersistenceOptions } from "@packages/persistence-memory";
import { PgliteDb, PgliteMigrations } from "@packages/persistence-pglite";
import type { PglitePersistenceOptions } from "@packages/persistence-pglite";
import { PostgresDb } from "@packages/persistence-postgres";
import type { PostgresPersistenceOptions } from "@packages/persistence-postgres";
import { formatDataDirLockLost, formatEnvError, persistenceSchema } from "@apps/library/bootstrap/config/env.schema-config";
import type { PersistenceEnv, PersistenceKind } from "@apps/library/bootstrap/config/env.schema-config";
import { PERSISTENCE_MIGRATIONS } from "@apps/library/bootstrap/config/persistence.constant-tuning";
import type { BookRepository } from "@apps/library/modules/book/application/ports/book.repository";
import type { BookEventRepository } from "@apps/library/modules/book/application/ports/book-event.repository";
import type { BookEventQueries } from "@apps/library/modules/book/application/ports/book-event.queries";
import type { LoanRepository } from "@apps/library/modules/loan/application/ports/loan.repository";
import type { LoanEventRepository } from "@apps/library/modules/loan/application/ports/loan-event.repository";
import type { LoanEventQueries } from "@apps/library/modules/loan/application/ports/loan-event.queries";
import { MemoryBookRepository } from "@apps/library/modules/book/infrastructure/persistence/repositories/memory-book.repository";
import { MemoryBookEventRepository } from "@apps/library/modules/book/infrastructure/persistence/repositories/memory-book-event.repository";
import { MemoryBookEventQueries } from "@apps/library/modules/book/infrastructure/persistence/repositories/memory-book-event.queries";
import { MemoryLoanRepository } from "@apps/library/modules/loan/infrastructure/persistence/repositories/memory-loan.repository";
import { MemoryLoanEventRepository } from "@apps/library/modules/loan/infrastructure/persistence/repositories/memory-loan-event.repository";
import { MemoryLoanEventQueries } from "@apps/library/modules/loan/infrastructure/persistence/repositories/memory-loan-event.queries";
import { PgliteBookRepository } from "@apps/library/modules/book/infrastructure/persistence/repositories/pglite-book.repository";
import { PgliteBookEventRepository } from "@apps/library/modules/book/infrastructure/persistence/repositories/pglite-book-event.repository";
import { PgliteBookEventQueries } from "@apps/library/modules/book/infrastructure/persistence/repositories/pglite-book-event.queries";
import { PostgresBookRepository } from "@apps/library/modules/book/infrastructure/persistence/repositories/postgres-book.repository";
import { PostgresBookEventRepository } from "@apps/library/modules/book/infrastructure/persistence/repositories/postgres-book-event.repository";
import { PostgresBookEventQueries } from "@apps/library/modules/book/infrastructure/persistence/repositories/postgres-book-event.queries";
import { PgliteLoanRepository } from "@apps/library/modules/loan/infrastructure/persistence/repositories/pglite-loan.repository";
import { PgliteLoanEventRepository } from "@apps/library/modules/loan/infrastructure/persistence/repositories/pglite-loan-event.repository";
import { PgliteLoanEventQueries } from "@apps/library/modules/loan/infrastructure/persistence/repositories/pglite-loan-event.queries";
import { PostgresLoanRepository } from "@apps/library/modules/loan/infrastructure/persistence/repositories/postgres-loan.repository";
import { PostgresLoanEventRepository } from "@apps/library/modules/loan/infrastructure/persistence/repositories/postgres-loan-event.repository";
import { PostgresLoanEventQueries } from "@apps/library/modules/loan/infrastructure/persistence/repositories/postgres-loan-event.queries";
import { closeBeforeDrop, runDatabases } from "../../support/postgres-run";

export interface PersistencePorts {
  bookRepository: BookRepository;
  bookEventRepository: BookEventRepository;
  bookEventQueries: BookEventQueries;
  loanRepository: LoanRepository;
  loanEventRepository: LoanEventRepository;
  loanEventQueries: LoanEventQueries;
}

const MEMORY_OPTIONS: MemoryPersistenceOptions = { errorDomain: PROJECT.name };

type PersistenceVariants = {
  [K in PersistenceKind]: (env: Extract<PersistenceEnv, { PERSISTENCE: K }>) => Promise<PersistencePorts>;
};

const PERSISTENCE_VARIANTS: PersistenceVariants = {
  memory: async (_env) => {
    const store = new MemoryStore(MEMORY_OPTIONS);
    return {
      bookRepository: new MemoryBookRepository(store),
      bookEventRepository: new MemoryBookEventRepository(store),
      bookEventQueries: new MemoryBookEventQueries(store),
      loanRepository: new MemoryLoanRepository(store),
      loanEventRepository: new MemoryLoanEventRepository(store),
      loanEventQueries: new MemoryLoanEventQueries(store),
    };
  },
  // The schema is laid down by the same migrations that db:migrate applies.
  pglite: async (env) => {
    const options: PglitePersistenceOptions = {
      errorDomain: PROJECT.name,
      dataDir: env.PGLITE_DATA_DIR,
      migrationsFolder: PERSISTENCE_MIGRATIONS.pglite,
      onLockLost: (dataDir) => {
        throw new Error(formatDataDirLockLost(dataDir));
      },
    };
    const db = await PgliteDb.open(options);
    await new PgliteMigrations(db, options).apply();
    return {
      bookRepository: new PgliteBookRepository(db),
      bookEventRepository: new PgliteBookEventRepository(db),
      bookEventQueries: new PgliteBookEventQueries(db),
      loanRepository: new PgliteLoanRepository(db),
      loanEventRepository: new PgliteLoanEventRepository(db),
      loanEventQueries: new PgliteLoanEventQueries(db),
    };
  },
  // Each call gets its own database: a clone of the run template with migrations, under the app role from DATABASE_URL.
  postgres: async (env) => {
    const options: PostgresPersistenceOptions = {
      errorDomain: PROJECT.name,
      databaseUrl: await (await runDatabases()).clone(env.DATABASE_URL),
      migrationsFolder: PERSISTENCE_MIGRATIONS.postgres,
    };
    const db = await PostgresDb.open(options);
    closeBeforeDrop(() => db.close());
    return {
      bookRepository: new PostgresBookRepository(db),
      bookEventRepository: new PostgresBookEventRepository(db),
      bookEventQueries: new PostgresBookEventQueries(db),
      loanRepository: new PostgresLoanRepository(db),
      loanEventRepository: new PostgresLoanEventRepository(db),
      loanEventQueries: new PostgresLoanEventQueries(db),
    };
  },
};

// The generic K ties a map row to its environment variant: over the union of variants the call does not resolve (TS #30581).
function createPersistenceOf<K extends PersistenceKind>(env: Extract<PersistenceEnv, { PERSISTENCE: K }>): Promise<PersistencePorts> {
  const create: PersistenceVariants[K] = PERSISTENCE_VARIANTS[env.PERSISTENCE];
  return create(env);
}

// The variant is taken with the same schema as in main.ts: an invalid PERSISTENCE gives the same failure text.
const parsed = persistenceSchema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(formatEnvError(parsed.error));
}
const env: PersistenceEnv = parsed.data;

export function createPersistence(): Promise<PersistencePorts> {
  return createPersistenceOf(env);
}
