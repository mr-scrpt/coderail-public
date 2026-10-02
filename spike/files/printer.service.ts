import { Injectable } from "@nestjs/common";
import { PrinterRepository } from "./printer.repository";

@Injectable()
export class PrinterService {
  constructor(private readonly printerRepository: PrinterRepository) {}

  findAll() {
    return this.printerRepository.findAll();
  }
}
