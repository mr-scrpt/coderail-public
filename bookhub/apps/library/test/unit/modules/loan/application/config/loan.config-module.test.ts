import { Test } from "@nestjs/testing";
import { expect, it } from "vitest";
import { LoanConfigModule } from "@apps/library/modules/loan/application/config/loan.config-module";
import { LOAN_CONFIG } from "@apps/library/modules/loan/application/config/loan.config-token";
import type { LoanConfig } from "@apps/library/modules/loan/application/config/loan.config-token";
import { LOAN_PERIOD } from "@apps/library/modules/loan/application/constants/loan.constant-tuning";

it("loan config takes the period from the loan constants", async () => {
  const moduleRef = await Test.createTestingModule({ imports: [LoanConfigModule.register()] }).compile();

  expect(moduleRef.get<LoanConfig>(LOAN_CONFIG)).toEqual({ period: { durationMs: LOAN_PERIOD.durationMs } });
});
