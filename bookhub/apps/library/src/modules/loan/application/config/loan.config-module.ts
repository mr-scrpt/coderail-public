import { Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import { LOAN_PERIOD } from "../constants/loan.constant-tuning";
import { LOAN_CONFIG } from "./loan.config-token";
import type { LoanConfig } from "./loan.config-token";

@Module({})
export class LoanConfigModule {
  static register(): DynamicModule {
    return {
      module: LoanConfigModule,
      providers: [{ provide: LOAN_CONFIG, useValue: { period: { durationMs: LOAN_PERIOD.durationMs } } satisfies LoanConfig }],
      exports: [LOAN_CONFIG],
    };
  }
}
