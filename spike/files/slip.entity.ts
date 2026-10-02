export interface Slip {
  id: string;
  reference: string;
  [key: string]: (() => void) | string;
}
