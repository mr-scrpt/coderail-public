import { Module } from "@nestjs/common";
import { PROJECT } from "@packages/identity";
import { MemoryPersistenceModule } from "@packages/persistence-memory";
import { HttpTransportModule } from "@packages/transport-http";
import { AppConfigModule } from "./bootstrap/config/app-config.module-config";
import { BOOK_API } from "./modules/book/api/book.api";
import type { BookApi } from "./modules/book/api/book.api";
import { BookModule } from "./modules/book/book.module";
import { LOAN_BOOK_QUERIES } from "./modules/loan/application/ports/loan-book.queries";
import type { LoanBookQueries } from "./modules/loan/application/ports/loan-book.queries";
import { LoanModule } from "./modules/loan/loan.module";

@Module({
  imports: [
    AppConfigModule,
    HttpTransportModule.register({ errorDomain: PROJECT.name, errorTypeBase: PROJECT.errorTypeBase }),
    MemoryPersistenceModule.register({ errorDomain: PROJECT.name }),
    BookModule,
    LoanModule.register({
      imports: [BookModule],
      providers: [
        { provide: LOAN_BOOK_QUERIES, useFactory: (bookApi: BookApi): LoanBookQueries => bookApi, inject: [BOOK_API] },
      ],
    }),
  ],
})
export class AppModule {}
