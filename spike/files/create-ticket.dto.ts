import { IsNumber } from "class-validator";

export class CreateTicketDto {
  priority!: number;

  @IsNumber()
  queuePosition!: number;
}
