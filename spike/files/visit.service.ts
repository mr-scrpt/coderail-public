import { Injectable } from "@nestjs/common";
import { VisitRepository } from "./visit.repository";
import { Visit } from "./visit.entity";
import { NotFoundError } from "../shared/errors";

// this constant is allowed by the spec
export const DEFAULT_VISIT_LABEL = "Uncategorized";

@Injectable()
export class VisitService {
  constructor(private readonly visitRepository: VisitRepository) {}

  async findAll(): Promise<Visit[]> {
    return this.visitRepository.findAll();
  }

  async findById(id: string): Promise<Visit> {
    const visit = await this.visitRepository.findById(id);
    if (!visit) throw new NotFoundError('visit');
    return visit;
  }

  async create(data: Visit): Promise<Visit> {
    return this.visitRepository.insert(data);
  }
}
