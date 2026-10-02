import { Injectable } from "@nestjs/common";
import { LoanRepository } from "./loan.repository";
import { Loan } from "./loan.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class LoanService {
  constructor(private readonly loanRepository: LoanRepository) {}

  async findAll(): Promise<Loan[]> {
    return this.loanRepository.findAll();
  }

  async findActive(): Promise<Loan[]> {
    return this.loanRepository.findByStatus('active');
  }

  async findById(id: string): Promise<Loan> {
    const loan = await this.loanRepository.findById(id);
    if (!loan) throw new NotFoundError('loan');
    return loan;
  }

  async create(data: Loan): Promise<Loan> {
    return this.loanRepository.insert(data);
  }

  async extend(id: string): Promise<Loan> {
    const loan = await this.loanRepository.findById(id);
    if (!loan) throw new NotFoundError('loan');
    return this.loanRepository.update(id, { ...loan, extended: true });
  }

  async remove(id: string): Promise<void> {
    const loan = await this.loanRepository.findById(id);
    if (!loan) throw new NotFoundError('loan');
    await this.loanRepository.delete(id);
  }
}
