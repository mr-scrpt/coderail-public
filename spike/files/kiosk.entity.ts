export interface Kiosk {
  id: string;
  location: string;
  ping(): void;
}
