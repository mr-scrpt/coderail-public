import "reflect-metadata";
import { join } from "node:path";
import { InvalidEnvError } from "@packages/bootstrap";
import { PROJECT } from "@packages/identity";
import { MemoryStore } from "@packages/persistence-memory";
import type { MemoryPersistenceOptions } from "@packages/persistence-memory";
import { PgliteDb, PgliteMigrations } from "@packages/persistence-pglite";
import type { PglitePersistenceOptions } from "@packages/persistence-pglite";
import { PostgresDb } from "@packages/persistence-postgres";
import type { PostgresPersistenceOptions } from "@packages/persistence-postgres";
import { persistenceSchema } from "@apps/library/bootstrap/config/env.config-schema";
import type { PersistenceConfig, PersistenceKind } from "@apps/library/bootstrap/config/env.config-schema";
import { PERSISTENCE_MIGRATIONS_ROOT } from "@apps/library/bootstrap/config/persistence.constant-tuning";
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
  [K in PersistenceKind]: (config: Extract<PersistenceConfig, { PERSISTENCE: K }>) => Promise<PersistencePorts>;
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
  pglite: async (config) => {
    const options: PglitePersistenceOptions = {
      errorDomain: PROJECT.name,
      dataDir: config.PGLITE_DATA_DIR,
      migrationsFolder: join(PERSISTENCE_MIGRATIONS_ROOT, "pglite"),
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
  postgres: async (config) => {
    const options: PostgresPersistenceOptions = {
      errorDomain: PROJECT.name,
      databaseUrl: await (await runDatabases()).clone(config.DATABASE_URL),
      migrationsFolder: join(PERSISTENCE_MIGRATIONS_ROOT, "postgres"),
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

function createPersistenceOf<K extends PersistenceKind>(config: Extract<PersistenceConfig, { PERSISTENCE: K }>): Promise<PersistencePorts> {
  const create: PersistenceVariants[K] = PERSISTENCE_VARIANTS[config.PERSISTENCE];
  return create(config);
}

const parsed = persistenceSchema.safeParse(process.env);
if (!parsed.success) {
  throw new InvalidEnvError(parsed.error);
}
const config: PersistenceConfig = parsed.data;

export function createPersistence(): Promise<PersistencePorts> {
  return createPersistenceOf(config);
}
