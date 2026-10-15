import { Module } from "@nestjs/common";
import { AppConfigModule } from "./bootstrap/config/app-config.module-config";
import { BOOK_API } from "./modules/book/api/book.api";
import type { BookApi } from "./modules/book/api/book.api";
import { BookModule } from "./modules/book/book.module";
import { LOAN_BOOK_PORT_QUERY } from "./modules/loan/application/ports/loan-book.port-query";
import type { LoanBookPortQuery } from "./modules/loan/application/ports/loan-book.port-query";
import { LoanModule } from "./modules/loan/loan.module";

@Module({
  imports: [
    AppConfigModule,
    BookModule,
    LoanModule.register({
      imports: [BookModule],
      providers: [
        { provide: LOAN_BOOK_PORT_QUERY, useFactory: (books: BookApi): LoanBookPortQuery => books, inject: [BOOK_API] },
      ],
    }),
  ],
})
export class AppModule {}
