import { Injectable } from "@nestjs/common";
import { Branch } from "./branch.entity";

@Injectable()
export class BranchRepository {
  private readonly items = new Map<string, Branch>();

  async insert(record: Branch): Promise<Branch> {
    this.items.set(record.id, record);
    return record;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findAll(): Promise<Branch[]> {
    const all: Branch[] = [];
    for (const value of this.items.values()) {
      all.push(value);
    }
    return all;
  }

  async findById(id: string): Promise<Branch | undefined> {
    return this.items.get(id);
  }

  async update(record: Branch): Promise<Branch> {
    this.items.set(record.id, record);
    return record;
  }
}

export class BranchAudit {}
