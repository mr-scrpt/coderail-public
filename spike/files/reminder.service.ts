import { Injectable } from "@nestjs/common";
import { ReminderRepository } from "./reminder.repository";
import { Reminder } from "./reminder.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class ReminderService {
  constructor(private readonly reminderRepository: ReminderRepository) {}

  async findById(id: string): Promise<Reminder> {
    const reminder = await this.reminderRepository.findById(id);
    if (!reminder) throw new NotFoundError('reminder');
    return reminder;
  }

  async create(data: Reminder): Promise<Reminder> {
    return this.reminderRepository.insert({ ...data, dueAt: this.defaultDueDate });
  }

  async reschedule(id: string): Promise<Reminder> {
    const reminder = await this.reminderRepository.findById(id);
    if (!reminder) throw new NotFoundError('reminder');
    return this.reminderRepository.update(id, { ...reminder, dueAt: this.defaultDueDate });
  }

  private get defaultDueDate(): Date {
    return new Date();
  }
}
