import { Module } from "@nestjs/common";
import { BOOK_PORT_MUTATION } from "./application/book.port-mutation";
import { CreateBookMutation } from "./application/create-book.mutation";
import { MEMORY_BOOK_TABLE } from "./infrastructure/persistence/memory-book-table.constant-token";
import { MemoryBookRepositoryMutation } from "./infrastructure/persistence/memory-book.repository-mutation";
import { BookController } from "./infrastructure/http/book.controller";

@Module({
  controllers: [BookController],
  providers: [
    { provide: MEMORY_BOOK_TABLE, useFactory: () => new Map() },
    { provide: BOOK_PORT_MUTATION, useClass: MemoryBookRepositoryMutation },
    CreateBookMutation,
  ],
  exports: [BOOK_PORT_MUTATION],
})
export class BookModule {}
