import { Module } from "@nestjs/common";
import { BookController } from "./http/book.controller";
import { BookRepository } from "./infrastructure/book.repository";
import { CreateBookService } from "./application/create-book.service";
import { GetBookService } from "./application/get-book.service";

@Module({
  controllers: [BookController],
  providers: [BookRepository, CreateBookService, GetBookService],
  exports: [BookRepository],
})
export class BookModule {}
