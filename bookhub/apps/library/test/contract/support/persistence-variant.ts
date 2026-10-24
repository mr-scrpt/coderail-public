import "reflect-metadata";
import { PROJECT } from "@packages/identity";
import { MemoryStore } from "@packages/persistence-memory";
import type { MemoryPersistenceOptions } from "@packages/persistence-memory";
import { formatEnvError, persistenceSchema } from "@apps/library/bootstrap/config/env.schema-config";
import type { PersistenceKind } from "@apps/library/bootstrap/config/env.schema-config";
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

export interface PersistencePorts {
  bookRepository: BookRepository;
  bookEventRepository: BookEventRepository;
  bookEventQueries: BookEventQueries;
  loanRepository: LoanRepository;
  loanEventRepository: LoanEventRepository;
  loanEventQueries: LoanEventQueries;
}

const MEMORY_OPTIONS: MemoryPersistenceOptions = { errorDomain: PROJECT.name };

const PERSISTENCE_VARIANTS = {
  memory: () => {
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
} satisfies Record<PersistenceKind, () => PersistencePorts>;

// The variant is taken with the same schema as in main.ts: an invalid PERSISTENCE gives the same failure text.
const parsed = persistenceSchema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(formatEnvError(parsed.error));
}

export const createPersistence = PERSISTENCE_VARIANTS[parsed.data.PERSISTENCE];
