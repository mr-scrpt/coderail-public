import { Module } from "@nestjs/common";
import { BookController } from "./book.controller";
import { BookRepository } from "./book.repository";
import { CreateBookService } from "./create-book.service";
import { GetBookService } from "./get-book.service";

@Module({
  controllers: [BookController],
  providers: [BookRepository, CreateBookService, GetBookService],
  exports: [BookRepository],
})
export class BookModule {}
