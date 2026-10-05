import { Injectable } from "@nestjs/common";
import { NotebookRepository } from "./notebook.repository";
import { Notebook } from "./notebook.entity";
import { NotFoundError } from "../shared/errors";

type NotebookProperties = {
  title: string;
};

@Injectable()
export class NotebookService {
  constructor(private readonly notebookRepository: NotebookRepository) {}

  async findAll(): Promise<Notebook[]> {
    return this.notebookRepository.findAll();
  }

  async findById(id: string): Promise<Notebook> {
    const notebook = await this.notebookRepository.findById(id);
    if (!notebook) throw new NotFoundError('notebook');
    return notebook;
  }

  async create(data: NotebookProperties): Promise<Notebook> {
    return this.notebookRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const notebook = await this.notebookRepository.findById(id);
    if (!notebook) throw new NotFoundError('notebook');
    await this.notebookRepository.delete(id);
  }
}
