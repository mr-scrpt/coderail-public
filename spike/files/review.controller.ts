import { Controller } from "@nestjs/common";
import { ReviewService } from "./review.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { prepareResult } from "../shared/prepare-result";

@Controller("reviews")
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  async findAll() {
    return prepareResult(await this.reviewService.findAll());
  }

  async findOne(id: string) {
    return await this.reviewService.findById(id);
  }

  async create(dto: CreateReviewDto) {
    return prepareResult(await this.reviewService.create(dto));
  }
}
