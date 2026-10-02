import { Injectable } from "@nestjs/common";
import { Ticket } from "./ticket.entity";

@Injectable()
export class TicketRepository {
  private readonly items = new Map<string, Ticket>();

  async findById(id: string): Promise<Ticket | undefined> {
    return this.items.get(id);
  }

  async insert(entity: Ticket): Promise<Ticket> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Ticket): Promise<Ticket> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
