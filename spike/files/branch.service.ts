import { Injectable } from "@nestjs/common";
import { BranchRepository } from "./branch.repository";
import { Branch } from "./branch.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class BranchService {
  constructor(private readonly branchRepository: BranchRepository) {}

  async findAll(): Promise<Branch[]> {
    return this.branchRepository.findAll();
  }

  async findById(id: string): Promise<Branch> {
    const branch = await this.branchRepository.findById(id);
    if (!branch) throw new NotFoundError('branch');
    return branch;
  }

  async create(data: Branch): Promise<Branch> {
    return this.branchRepository.insert(normalizeBranchCode(data));
  }
}

function normalizeBranchCode(data: Branch): Branch {
  return { ...data, code: data.code.toUpperCase() };
}
