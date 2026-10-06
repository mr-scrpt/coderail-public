import { Module } from "@nestjs/common";
import { BookModule } from "../book/book.module";
import { LoanController } from "./http/loan.controller";
import { LoanRepository } from "./infrastructure/loan.repository";
import { CreateLoanService } from "./application/create-loan.service";

@Module({
  imports: [BookModule],
  controllers: [LoanController],
  providers: [LoanRepository, CreateLoanService],
})
export class LoanModule {}
