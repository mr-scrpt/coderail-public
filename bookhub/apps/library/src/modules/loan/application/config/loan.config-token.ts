export const LOAN_CONFIG = Symbol("LoanConfig");

export interface LoanConfig {
  period: { durationMs: number };
}
