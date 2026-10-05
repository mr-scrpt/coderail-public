import { Injectable } from "@nestjs/common";
import { SyllabusRepository } from "./syllabus.repository";
import { Syllabus } from "./syllabus.entity";

type SyllabusProps = {
  title: string;
};

@Injectable()
export class SyllabusService {
  constructor(private readonly syllabusRepository: SyllabusRepository) {}

  async findAll(): Promise<Syllabus[]> {
    return this.syllabusRepository.findAll();
  }

  async create(data: SyllabusProps): Promise<Syllabus> {
    return this.syllabusRepository.insert(data);
  }
}
