import { Module } from "@nestjs/common";
import { BookModule } from "./modules/book/book.module";
import { LoanModule } from "./modules/loan/loan.module";

@Module({ imports: [BookModule, LoanModule] })
export class AppModule {}
