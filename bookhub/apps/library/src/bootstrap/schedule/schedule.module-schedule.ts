import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { OperationKeysSweepTask } from "./operation-keys.task-schedule";

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [OperationKeysSweepTask],
})
export class AppScheduleModule {}
