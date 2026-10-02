import { Injectable } from "@nestjs/common";
import { GenreRepository } from "./genre.repository";
import { Genre } from "./genre.entity";
import { NotFoundError } from "../shared/errors";

export const DEFAULT_GENRE_LABEL = "Uncategorized";

@Injectable()
export class GenreService {
  constructor(private readonly genreRepository: GenreRepository) {}

  async findAll(): Promise<Genre[]> {
    return this.genreRepository.findAll();
  }

  async findById(id: string): Promise<Genre> {
    const genre = await this.genreRepository.findById(id);
    if (!genre) throw new NotFoundError('genre');
    return genre;
  }

  async create(data: Genre): Promise<Genre> {
    return this.genreRepository.insert(data);
  }
}
