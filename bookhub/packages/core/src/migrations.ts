export interface Migrations {
  pending(): Promise<readonly string[]>;
  apply(): Promise<readonly string[]>;
}

export const MIGRATIONS = Symbol("Migrations");
