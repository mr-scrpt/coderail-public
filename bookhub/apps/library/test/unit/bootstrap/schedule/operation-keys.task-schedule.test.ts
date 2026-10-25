import "reflect-metadata";
import { ScheduleModule, SchedulerRegistry } from "@nestjs/schedule";
import { Test } from "@nestjs/testing";
import type { TestingModule } from "@nestjs/testing";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { mock } from "vitest-mock-extended";
import type { MockProxy } from "vitest-mock-extended";
import { OPERATION_KEY_RETENTION, OPERATION_KEYS } from "@packages/core";
import type { OperationKeys } from "@packages/core";
import {
  OPERATION_KEYS_SWEEP_INTERVAL,
  OperationKeysSweepTask,
} from "@apps/library/bootstrap/schedule/operation-keys.task-schedule";

let operationKeys: MockProxy<OperationKeys>;
let app: TestingModule;

beforeEach(async () => {
  vi.useFakeTimers();
  operationKeys = mock<OperationKeys>();
  operationKeys.sweep.mockResolvedValue(0);
  const moduleRef = await Test.createTestingModule({
    imports: [ScheduleModule.forRoot()],
    providers: [OperationKeysSweepTask, { provide: OPERATION_KEYS, useValue: operationKeys }],
  }).compile();
  app = await moduleRef.init();
});

afterEach(async () => {
  await app.close();
  vi.useRealTimers();
});

it("operation keys sweep runs once per sweep interval", async () => {
  await vi.advanceTimersByTimeAsync(OPERATION_KEY_RETENTION.sweepIntervalMs - 1);
  expect(operationKeys.sweep).not.toHaveBeenCalled();

  await vi.advanceTimersByTimeAsync(1);
  expect(operationKeys.sweep).toHaveBeenCalledTimes(1);

  await vi.advanceTimersByTimeAsync(OPERATION_KEY_RETENTION.sweepIntervalMs);
  expect(operationKeys.sweep).toHaveBeenCalledTimes(2);
});

it("operation keys sweep interval is registered by name and cleared on close", async () => {
  expect(app.get(SchedulerRegistry).getInterval(OPERATION_KEYS_SWEEP_INTERVAL)).toBeDefined();
  expect(vi.getTimerCount()).toBe(1);

  await app.close();

  expect(vi.getTimerCount()).toBe(0);
  await vi.advanceTimersByTimeAsync(OPERATION_KEY_RETENTION.sweepIntervalMs);
  expect(operationKeys.sweep).not.toHaveBeenCalled();
});
