import { Module } from "@nestjs/common";
import type { DynamicModule, Type } from "@nestjs/common";
import { provideHttpReplier } from "@packages/transport-http";
import type { PersistenceKind } from "../../bootstrap/config/env.config-schema";
import { BOOK_API } from "./api/book.api";
import type { BookApi } from "./api/book.api";
import { BOOK_REPOSITORY } from "./application/ports/book.repository";
import type { BookRepository } from "./application/ports/book.repository";
import { BOOK_QUERIES } from "./application/ports/book.queries";
import type { BookQueries } from "./application/ports/book.queries";
import { BOOK_EVENT_REPOSITORY } from "./application/ports/book-event.repository";
import type { BookEventRepository } from "./application/ports/book-event.repository";
import { BOOK_EVENT_QUERIES } from "./application/ports/book-event.queries";
import type { BookEventQueries } from "./application/ports/book-event.queries";
import { CreateBookCommandHandler } from "./application/commands/create-book.command-handler";
import { WithdrawBookCommandHandler } from "./application/commands/withdraw-book.command-handler";
import { GetBookQueryHandler } from "./application/queries/get-book.query-handler";
import { ListBooksQueryHandler } from "./application/queries/list-books.query-handler";
import { ListBookEventsQueryHandler } from "./application/queries/list-book-events.query-handler";
import { MemoryBookRepository } from "./infrastructure/persistence/repositories/memory-book.repository";
import { MemoryBookQueries } from "./infrastructure/persistence/repositories/memory-book.queries";
import { MemoryBookEventRepository } from "./infrastructure/persistence/repositories/memory-book-event.repository";
import { MemoryBookEventQueries } from "./infrastructure/persistence/repositories/memory-book-event.queries";
import { PgliteBookRepository } from "./infrastructure/persistence/repositories/pglite-book.repository";
import { PgliteBookQueries } from "./infrastructure/persistence/repositories/pglite-book.queries";
import { PgliteBookEventRepository } from "./infrastructure/persistence/repositories/pglite-book-event.repository";
import { PgliteBookEventQueries } from "./infrastructure/persistence/repositories/pglite-book-event.queries";
import { PostgresBookRepository } from "./infrastructure/persistence/repositories/postgres-book.repository";
import { PostgresBookQueries } from "./infrastructure/persistence/repositories/postgres-book.queries";
import { PostgresBookEventRepository } from "./infrastructure/persistence/repositories/postgres-book-event.repository";
import { PostgresBookEventQueries } from "./infrastructure/persistence/repositories/postgres-book-event.queries";
import { BookController } from "./infrastructure/http/book.controller";

interface BookPersistence {
  repository: Type<BookRepository>;
  queries: Type<BookQueries>;
  eventRepository: Type<BookEventRepository>;
  eventQueries: Type<BookEventQueries>;
}

const BOOK_PERSISTENCE = {
  memory: {
    repository: MemoryBookRepository,
    queries: MemoryBookQueries,
    eventRepository: MemoryBookEventRepository,
    eventQueries: MemoryBookEventQueries,
  },
  pglite: {
    repository: PgliteBookRepository,
    queries: PgliteBookQueries,
    eventRepository: PgliteBookEventRepository,
    eventQueries: PgliteBookEventQueries,
  },
  postgres: {
    repository: PostgresBookRepository,
    queries: PostgresBookQueries,
    eventRepository: PostgresBookEventRepository,
    eventQueries: PostgresBookEventQueries,
  },
} satisfies Record<PersistenceKind, BookPersistence>;

export interface BookPersistenceSource {
  PERSISTENCE: PersistenceKind;
}

@Module({})
export class BookModule {
  static register(options: { source: BookPersistenceSource }): DynamicModule {
    const persistence = BOOK_PERSISTENCE[options.source.PERSISTENCE];
    return {
      module: BookModule,
      controllers: [BookController],
      providers: [
        provideHttpReplier(),
        { provide: BOOK_REPOSITORY, useClass: persistence.repository },
        { provide: BOOK_QUERIES, useClass: persistence.queries },
        { provide: BOOK_EVENT_REPOSITORY, useClass: persistence.eventRepository },
        { provide: BOOK_EVENT_QUERIES, useClass: persistence.eventQueries },
        { provide: BOOK_API, useFactory: (bookQueries: BookQueries): BookApi => bookQueries, inject: [BOOK_QUERIES] },
        CreateBookCommandHandler,
        WithdrawBookCommandHandler,
        GetBookQueryHandler,
        ListBooksQueryHandler,
        ListBookEventsQueryHandler,
      ],
      exports: [BOOK_API],
    };
  }
}
