import { Inject, Injectable } from "@nestjs/common";
import { Interval } from "@nestjs/schedule";
import { OPERATION_KEY_RETENTION, OPERATION_KEYS } from "@packages/core";
import type { OperationKeys } from "@packages/core";

export const OPERATION_KEYS_SWEEP_INTERVAL = "operation-keys-sweep";

// The key lifetime is enforced by a sweep inside the app process (decision 8 M003, R005): every sweepIntervalMs
// keys older than ttlMs are deleted. Nest logs a sweep failure itself, and the next call runs on schedule.
@Injectable()
export class OperationKeysSweepTask {
  constructor(@Inject(OPERATION_KEYS) private readonly operationKeys: OperationKeys) {}

  @Interval(OPERATION_KEYS_SWEEP_INTERVAL, OPERATION_KEY_RETENTION.sweepIntervalMs)
  async sweep(): Promise<void> {
    await this.operationKeys.sweep();
  }
}
