import { Module } from "@nestjs/common";
import { provideHttpReplier } from "../../shared/infrastructure/http/http-replier";
import { MemoryPersistenceModule } from "../../shared/infrastructure/persistence/memory/memory-persistence.module";
import { BOOK_API } from "./api/book.api";
import type { BookApi } from "./api/book.api";
import { BOOK_PORT_MUTATION } from "./application/ports/book.port-mutation";
import { CreateBookCommandHandler } from "./application/commands/create-book.command-handler";
import { BOOK_PORT_QUERY } from "./application/ports/book.port-query";
import type { BookPortQuery } from "./application/ports/book.port-query";
import { GetBookQueryHandler } from "./application/queries/get-book.query-handler";
import { ListBooksQueryHandler } from "./application/queries/list-books.query-handler";
import { MemoryBookRepositoryMutation } from "./infrastructure/persistence/repositories/memory-book.repository-mutation";
import { MemoryBookRepositoryQuery } from "./infrastructure/persistence/repositories/memory-book.repository-query";
import { BookController } from "./infrastructure/http/book.controller";

@Module({
  imports: [MemoryPersistenceModule],
  controllers: [BookController],
  providers: [
    provideHttpReplier(),
    { provide: BOOK_PORT_MUTATION, useClass: MemoryBookRepositoryMutation },
    { provide: BOOK_PORT_QUERY, useClass: MemoryBookRepositoryQuery },
    { provide: BOOK_API, useFactory: (books: BookPortQuery): BookApi => books, inject: [BOOK_PORT_QUERY] },
    CreateBookCommandHandler,
    GetBookQueryHandler,
    ListBooksQueryHandler,
  ],
  exports: [BOOK_API],
})
export class BookModule {}
