export interface Badge {
  id: string;
  validate(): boolean;
  level: number;
}
