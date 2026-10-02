import { Controller } from "@nestjs/common";
import { ReminderService } from "./reminder.service";
import { prepareResult } from "../shared/prepare-result";

@Controller("reminders")
export class ReminderController {
  constructor(private readonly reminderService: ReminderService) {}

  async markAllSeen(ids: string[]) {
    let last = ids[0];
    for (const id of ids) {
      last = id;
    }
    return prepareResult(await this.reminderService.markSeen(last));
  }
}
