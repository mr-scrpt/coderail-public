import { Injectable } from "@nestjs/common";
import { Token } from "./token.entity";

@Injectable()
export class TokenRepository {
  private readonly items = new Map<string, Token>();

  async findAll(): Promise<Token[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Token> {
    return this.items.get(id) ?? ({ id, label: "" } as Token);
  }

  async insert(entity: Token): Promise<Token> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Token): Promise<Token> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
