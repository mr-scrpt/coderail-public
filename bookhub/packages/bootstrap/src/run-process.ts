export type ProcessSignal = "SIGTERM" | "SIGINT";

export interface RunProcess {
  readonly env: Readonly<Record<string, string | undefined>>;
  writeError(failure: unknown): void;
  exit(code: number): void;
  onSignal(signals: readonly ProcessSignal[], listener: (signal: ProcessSignal) => void): void;
  onCrash(listener: (error: unknown) => void): void;
}

export const realProcess: RunProcess = {
  env: process.env,
  writeError: (failure) => {
    console.error(failure);
  },
  exit: (code) => {
    process.exit(code);
  },
  onSignal: (signals, listener) => {
    for (const signal of signals) {
      process.on(signal, () => listener(signal));
    }
  },
  onCrash: (listener) => {
    process.on("uncaughtException", listener);
    process.on("unhandledRejection", listener);
  },
};
