import { Injectable } from "@nestjs/common";
import { ReservationRepository } from "./reservation.repository";
import { MemberService } from "../member/member.service";
import { CopyService } from "../copy/copy.service";
import { Reservation } from "./reservation.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class ReservationService {
  constructor(
    private readonly reservationRepository: ReservationRepository,
    private readonly memberService: MemberService,
    private readonly copyService: CopyService,
  ) {}

  async findAll(): Promise<Reservation[]> {
    return this.reservationRepository.findAll();
  }

  async findById(id: string): Promise<Reservation> {
    const reservation = await this.reservationRepository.findById(id);
    if (!reservation) throw new NotFoundError('reservation');
    return reservation;
  }

  async create(data: Reservation): Promise<Reservation> {
    await this.memberService.findById(data.memberId);
    await this.copyService.findById(data.copyId);
    return this.reservationRepository.insert(this.withExpiry(data));
  }

  private withExpiry(data: Reservation): Reservation {
    return { ...data, expiresAt: new Date() };
  }
}
