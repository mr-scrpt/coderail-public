export interface Reservation {
  id: string;
  memberId: string;
  expiresAt: Date;
  note?: string;
}
