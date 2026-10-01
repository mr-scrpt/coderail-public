import { Controller } from "@nestjs/common";
import { ReservationService } from "./reservation.service";
import { CreateReservationDto } from "./dto/create-reservation.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("reservations")
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  async findAll() {
    return prepareResult(await this.reservationService.findAll());
  }

  async create(dto: CreateReservationDto) {
    try {
      return prepareResult(await this.reservationService.create(dto));
    } catch {
      return prepareResult(null);
    }
  }

  async remove(id: string) {
    return prepareResult(await this.reservationService.remove(id));
  }
}
