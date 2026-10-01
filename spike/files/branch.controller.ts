import { Controller } from "@nestjs/common";
import { BranchService } from "./branch.service";
import { CreateBranchDto } from "./dto/create-branch.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("branches")
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  async findAll() {
    return prepareResult(await this.branchService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.branchService.findById(id));
  }

  async create(dto: CreateBranchDto) {
    return prepareResult(await this.branchService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.branchService.remove(id));
  }
}
