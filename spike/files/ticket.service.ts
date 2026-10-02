import { Injectable } from "@nestjs/common";
import { TicketRepository } from "./ticket.repository";
import { KioskService } from "../kiosk/kiosk.service";
import { Ticket } from "./ticket.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class TicketService {
  constructor(private readonly kioskService: KioskService, private readonly ticketRepository: TicketRepository) {}

  async findAll(): Promise<Ticket[]> {
    return this.ticketRepository.findAll();
  }

  async findById(id: string): Promise<Ticket> {
    const ticket = await this.ticketRepository.findById(id);
    if (!ticket) throw new NotFoundError('ticket');
    return ticket;
  }

  async create(data: Ticket): Promise<Ticket> {
    return this.ticketRepository.insert(data);
  }
}
