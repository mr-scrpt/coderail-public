import { Inject, Injectable } from "@nestjs/common";
import { ok } from "../../../../../shared/kernel/app-result";
import type { Result } from "../../../../../shared/kernel/app-result";
import { MEMORY_STORE } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { MemoryStore, MemoryTable } from "../../../../../shared/infrastructure/persistence/memory/memory-store";
import type { Loan } from "../../../domain/loan.entity";
import type { LoanRepository } from "../../../application/ports/loan.repository";
import { MEMORY_LOAN_CONSTRAINTS, MEMORY_LOAN_GUARDS, MEMORY_LOAN_TABLE } from "../records/memory-loan.record";
import type { MemoryLoanRecord } from "../records/memory-loan.record";
import { memoryLoanMapperPersistence } from "../mappers/memory-loan.mapper-persistence";

@Injectable()
export class MemoryLoanRepository implements LoanRepository {
  private readonly table: MemoryTable<MemoryLoanRecord>;

  constructor(@Inject(MEMORY_STORE) memoryStore: MemoryStore) {
    this.table = memoryStore.table<MemoryLoanRecord>(MEMORY_LOAN_TABLE, MEMORY_LOAN_CONSTRAINTS);
  }

  async add(loan: Loan): Promise<Result<Loan>> {
    const inserted = this.table.insert(memoryLoanMapperPersistence.toMemoryLoanRecord(loan));
    return inserted.ok ? ok(loan) : inserted;
  }

  async markReturned(id: string): Promise<Result<Loan>> {
    const updated = this.table.update(id, { status: "RETURNED" }, MEMORY_LOAN_GUARDS.active);
    return updated.ok ? ok(memoryLoanMapperPersistence.toLoan(updated.value)) : updated;
  }

  async renew(id: string, currentDueAt: string, dueAt: string): Promise<Result<Loan>> {
    const updated = this.table.update(id, { dueAt }, MEMORY_LOAN_GUARDS.activeWithDueAt(currentDueAt));
    return updated.ok ? ok(memoryLoanMapperPersistence.toLoan(updated.value)) : updated;
  }
}
