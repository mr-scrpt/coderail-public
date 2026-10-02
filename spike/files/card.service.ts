import { Injectable } from "@nestjs/common";
import { CardRepository } from "./card.repository";
import { Card } from "./card.entity";

@Injectable()
export class CardService {
  private cardRepository: CardRepository;

  constructor(cardRepository: CardRepository) {
    this.cardRepository = cardRepository;
  }

  async findAll(): Promise<Card[]> {
    return this.cardRepository.findAll();
  }
}
