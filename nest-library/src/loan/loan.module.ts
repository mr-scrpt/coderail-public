import { Module } from "@nestjs/common";
import { BookModule } from "../modules/book/book.module";
import { LoanController } from "./loan.controller";
import { LoanRepository } from "./loan.repository";
import { CreateLoanService } from "./create-loan.service";

@Module({
  imports: [BookModule],
  controllers: [LoanController],
  providers: [LoanRepository, CreateLoanService],
})
export class LoanModule {}
