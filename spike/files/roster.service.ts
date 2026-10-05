import { Injectable } from "@nestjs/common";
import { RosterRepository } from "./roster.repository";
import { Roster } from "./roster.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class RosterService {
  constructor(private readonly rosterRepository: RosterRepository) {}

  async findAll(): Promise<Roster[]> {
    return this.rosterRepository.findAll();
  }

  async findById(id: string): Promise<Roster> {
    const roster = await this.rosterRepository.findById(id);
    if (!roster) throw new NotFoundError('roster');
    return roster;
  }

  async create(data: RosterProps): Promise<Roster> {
    return this.rosterRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const roster = await this.rosterRepository.findById(id);
    if (!roster) throw new NotFoundError('roster');
    await this.rosterRepository.delete(id);
  }
}

type RosterProps = {
  title: string;
};
