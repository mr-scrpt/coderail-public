import { Injectable } from "@nestjs/common";
import { Reservation } from "./reservation.entity";

@Injectable()
export class ReservationRepository {
  private readonly items = new Map<string, Reservation>();

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async update(entry: Reservation): Promise<Reservation> {
    this.items.set(entry.id, entry);
    return entry;
  }

  async findAll(): Promise<Reservation[]> {
    return [...this.items.values()];
  }

  async insert(entry: Reservation): Promise<Reservation> {
    this.items.set(entry.id, entry);
    return entry;
  }

  async findById(id: string): Promise<Reservation | undefined> {
    return this.items.get(id);
  }

  async findByMember(memberId: string): Promise<Reservation[]> {
    return [...this.items.values()].filter((reservation) => reservation.memberId === memberId);
  }
}
