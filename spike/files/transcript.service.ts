import { Injectable } from "@nestjs/common";
import { TranscriptRepository } from "./transcript.repository";
import { Transcript } from "./transcript.entity";

type TranscriptProps = {
  title: string;
};

@Injectable()
export class TranscriptService {
  constructor(private readonly transcriptRepository: TranscriptRepository) {}

  async findAll(): Promise<Transcript[]> {
    return this.transcriptRepository.findAll();
  }

  async create(data: TranscriptProps): Promise<Transcript> {
    return this.transcriptRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    await this.transcriptRepository.delete(id);
  }
}
