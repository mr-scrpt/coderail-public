import { Controller } from "@nestjs/common";
import { BookService } from "./book.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("books")
export class BookController {
  constructor(private readonly bookService: BookService) {}

  async findAll() {
    return prepareResult(await this.bookService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.bookService.findById(id));
  }

  async create(dto: CreateBookDto) {
    return prepareResult(await this.bookService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.bookService.remove(id));
  }
}
