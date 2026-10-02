import { StaffRepository } from "./staff.repository";
import { Staff } from "./staff.entity";
import { NotFoundError } from "../shared/errors";

export class StaffService {
  constructor(private readonly staffRepository: StaffRepository) {}

  async findAll(): Promise<Staff[]> {
    return this.staffRepository.findAll();
  }

  async findById(id: string): Promise<Staff> {
    const staff = await this.staffRepository.findById(id);
    if (!staff) throw new NotFoundError('staff');
    return staff;
  }

  async create(data: Staff): Promise<Staff> {
    return this.staffRepository.insert(data);
  }
}
