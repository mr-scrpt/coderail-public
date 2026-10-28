export class PendingMigrationsError extends Error {
  constructor(readonly names: readonly string[]) {
    super(`Pending migrations: ${names.join(", ")} — run db:migrate`);
    this.name = "PendingMigrationsError";
  }
}
