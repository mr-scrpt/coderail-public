import { Injectable } from "@nestjs/common";
import { TokenRepository } from "./token.repository";
import { Token } from "./token.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class TokenService {
  constructor(private readonly tokenRepository: TokenRepository) {}

  async findById(id: string): Promise<Token> {
    const token = await this.tokenRepository.findById(id);
    if (!token) throw new NotFoundError('token');
    return token;
  }

  async create(data: Token): Promise<Token> {
    return this.tokenRepository.insert(this.expiry(data));
  }

  async renew(id: string): Promise<Token> {
    const token = await this.tokenRepository.findById(id);
    if (!token) throw new NotFoundError('token');
    return this.tokenRepository.update(id, this.expiry(token));
  }

  protected expiry(data: Token): Token {
    return { ...data, expiresAt: new Date() };
  }
}
