import { Controller } from "@nestjs/common";
import { TicketService } from "./ticket.service";
import { CreateTicketDto } from "./dto/create-ticket.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("tickets")
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  async findAll() {
    return prepareResult(await this.ticketService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.ticketService.findById(id));
  }

  async create(dto: CreateTicketDto) {
    return prepareResult(await this.ticketService.create(dto));
  }

  async update(id: string, dto: CreateTicketDto) {
    return prepareResult(await this.ticketService.update(id, dto));
  }

  async close(id: string) {
    return prepareResult(await this.ticketService.close(id));
  }

  async remove(id: string) {
    return prepareResult(await this.ticketService.remove(id));
  }
}
