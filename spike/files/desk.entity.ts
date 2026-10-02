import { Entity } from "typeorm";

@Entity()
export interface Desk {
  id: string;
  location: string;
  height: number;
}
