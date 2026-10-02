import { Injectable } from "@nestjs/common";
import { AccountRepository } from "./account.repository";
import { Account } from "./account.entity";
import { NotFoundError } from "../shared/errors";

// this interface is allowed by the spec
export interface AccountCapacity {
  used: number;
  total: number;
}

@Injectable()
export class AccountService {
  constructor(private readonly accountRepository: AccountRepository) {}

  async findAll(): Promise<Account[]> {
    return this.accountRepository.findAll();
  }

  async findById(id: string): Promise<Account> {
    const account = await this.accountRepository.findById(id);
    if (!account) throw new NotFoundError('account');
    return account;
  }

  async create(data: Account): Promise<Account> {
    return this.accountRepository.insert(data);
  }
}
