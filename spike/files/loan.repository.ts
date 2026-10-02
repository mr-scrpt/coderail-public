import { Injectable } from "@nestjs/common";
import { Loan } from "./loan.entity";

@Injectable()
export class LoanRepository {
  private readonly items = new Map<string, Loan>();

  async insert(record: Loan): Promise<Loan> {
    this.items.set(record.id, record);
    return record;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async findAll(): Promise<Loan[]> {
    const all: Loan[] = [];
    for (const value of this.items.values()) {
      all.push(value);
    }
    return all;
  }

  async findById(id: string): Promise<Loan | undefined> {
    return this.items.get(id);
  }

  async update(record: Loan): Promise<Loan> {
    this.items.set(record.id, record);
    return record;
  }

  async findByMemberAndStatus(memberId: string, status: string): Promise<Loan[]> {
    return [...this.items.values()].filter((loan) => loan.memberId === memberId && loan.status === status);
  }
}
