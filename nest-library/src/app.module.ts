import { Module } from "@nestjs/common";
import { AppConfigModule } from "./bootstrap/config/app-config.module-config";
import { BookModule } from "./modules/book/book.module";
import { LoanModule } from "./modules/loan/loan.module";

@Module({ imports: [AppConfigModule, BookModule, LoanModule] })
export class AppModule {}
