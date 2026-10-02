import { Controller } from "@nestjs/common";
import { CardService } from "./card.service";
import { CreateCardDto } from "./dto/create-card.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("cards")
export class CardController {
  constructor(private readonly cardService: CardService) {}

  async findAll() {
    return prepareResult(await this.cardService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.cardService.findById(id));
  }

  async create(dto: CreateCardDto) {
    return prepareResult(await this.cardService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.cardService.remove(id));
  }
}

function maskCardNumber(value: string): string {
  return value.slice(-4).padStart(value.length, "*");
}
