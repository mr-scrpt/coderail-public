import { Module } from "@nestjs/common";
import { BookModule } from "./book/book.module";
import { LoanModule } from "./loan/loan.module";

@Module({ imports: [BookModule, LoanModule] })
export class AppModule {}
