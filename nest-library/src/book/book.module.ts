import { Module } from "@nestjs/common";
import { BookController } from "./book.controller";
import { BookRepository } from "./book.repository";
import { CreateBookService } from "./create-book.service";

@Module({
  controllers: [BookController],
  providers: [BookRepository, CreateBookService],
})
export class BookModule {}
