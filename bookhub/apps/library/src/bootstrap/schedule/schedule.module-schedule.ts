import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { OperationKeysSweepTask } from "./operation-keys.task-schedule";

// Only the app picks up scheduled tasks; the migrations context does not attach them.
@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [OperationKeysSweepTask],
})
export class AppScheduleModule {}
