import { Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import { PROJECT } from "@packages/identity";
import { MemoryPersistenceModule } from "@packages/persistence-memory";
import { HttpTransportModule } from "@packages/transport-http";
import { AppConfigModule } from "./bootstrap/config/app-config.module-config";
import type { Env, PersistenceKind } from "./bootstrap/config/env.schema-config";
import { BOOK_API } from "./modules/book/api/book.api";
import type { BookApi } from "./modules/book/api/book.api";
import { BookModule } from "./modules/book/book.module";
import { LOAN_BOOK_QUERIES } from "./modules/loan/application/ports/loan-book.queries";
import type { LoanBookQueries } from "./modules/loan/application/ports/loan-book.queries";
import { LoanModule } from "./modules/loan/loan.module";

const PERSISTENCE_MODULES = {
  memory: (_env) => MemoryPersistenceModule.register({ errorDomain: PROJECT.name }),
} satisfies { [K in PersistenceKind]: (env: Extract<Env, { PERSISTENCE: K }>) => DynamicModule };

@Module({})
export class AppModule {
  static register(env: Env): DynamicModule {
    const book = BookModule.register({ persistence: env.PERSISTENCE });
    return {
      module: AppModule,
      imports: [
        AppConfigModule.register(env),
        HttpTransportModule.register({ errorDomain: PROJECT.name, errorTypeBase: PROJECT.errorTypeBase }),
        PERSISTENCE_MODULES[env.PERSISTENCE](env),
        book,
        LoanModule.register({
          persistence: env.PERSISTENCE,
          imports: [book],
          providers: [
            { provide: LOAN_BOOK_QUERIES, useFactory: (bookApi: BookApi): LoanBookQueries => bookApi, inject: [BOOK_API] },
          ],
        }),
      ],
    };
  }
}
