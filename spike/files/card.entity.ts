export interface Card {
  id: string;
  number: string;
  onExpire: () => void;
}
