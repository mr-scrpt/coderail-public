import { Injectable } from "@nestjs/common";
import { LockerRepository } from "./locker.repository";
import { Locker } from "./locker.entity";
import { NotFoundError } from "../shared/errors";

// Lockers are assigned to members for the duration of a single visit.
@Injectable()
export class LockerService {
  constructor(private readonly lockerRepository: LockerRepository) {}

  async findAll(): Promise<Locker[]> {
    return this.lockerRepository.findAll();
  }

  async findById(id: string): Promise<Locker> {
    const locker = await this.lockerRepository.findById(id);
    if (!locker) throw new NotFoundError('locker');
    return locker;
  }

  async create(data: Locker): Promise<Locker> {
    return this.lockerRepository.insert(data);
  }
}
