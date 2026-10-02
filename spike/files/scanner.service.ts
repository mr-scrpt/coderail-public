import { Injectable } from "@nestjs/common";
import { ScannerRepository } from "./scanner.repository";
import { Scanner } from "./scanner.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class ScannerService {
  constructor(private readonly scannerRepository: ScannerRepository) {}

  async findAll(): Promise<Scanner[]> {
    return this.scannerRepository.findAll();
  }

  async findActive(): Promise<Scanner[]> {
    return this.scannerRepository.findByStatus('active');
  }

  async findById(id: string): Promise<Scanner> {
    const scanner = await this.scannerRepository.findById(id);
    if (!scanner) throw new NotFoundError('scanner');
    return scanner;
  }

  async create(data: Scanner): Promise<Scanner> {
    return this.scannerRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const scanner = await this.scannerRepository.findById(id);
    if (!scanner) throw new NotFoundError('scanner');
    await this.scannerRepository.delete(id);
  }

  findBySerial(serial: string) {
    return this.scannerRepository.findBySerial(serial);
  }
}
