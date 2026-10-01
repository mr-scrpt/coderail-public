import { Controller } from "@nestjs/common";
import { GenreService } from "./genre.service";
import { CreateGenreDto } from "./dto/create-genre.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("genres")
export class GenreController {
  constructor(private readonly genreService: GenreService) {}

  async findAll() {
    return prepareResult(await this.genreService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.genreService.findById(id));
  }

  async create(dto: CreateGenreDto) {
    return prepareResult(await this.genreService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.genreService.remove(id));
  }
}
