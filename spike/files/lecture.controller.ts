import { Controller } from "@nestjs/common";
import { LectureService } from "./lecture.service";
import { CreateLectureDto } from "./dto/create-lecture.dto";
import { prepareResult } from "../shared/prepare-result";

// Pure string normalization belongs next to the controller; the spec's Members list only covers the class.
function normalizeLectureName(name: string): string {
  return name.trim();
}

@Controller("lectures")
export class LectureController {
  constructor(private readonly lectureService: LectureService) {}

  async findAll() {
    return prepareResult(await this.lectureService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.lectureService.findById(id));
  }

  async create(dto: CreateLectureDto) {
    return prepareResult(await this.lectureService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.lectureService.remove(id));
  }
}
