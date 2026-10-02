import { Injectable } from "@nestjs/common";
import { Label } from "./label.entity";

@Injectable()
export class LabelRepository {
  private readonly items = new Map<string, Label>();

  async findAll(): Promise<Label[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Label | undefined> {
    return this.items.get(id);
  }

  insert(entity: Label): Label {
    this.items.set(entity.id, entity);
    return entity;
  }

  async update(entity: Label): Promise<Label> {
    this.items.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
