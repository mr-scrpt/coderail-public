import { Injectable } from "@nestjs/common";
import { ReviewRepository } from "./review.repository";
import { Review } from "./review.entity";
import { NotFoundError } from "../shared/errors";

@Injectable()
export class ReviewManager {
  constructor(private readonly reviewRepository: ReviewRepository) {}

  async findAll(): Promise<Review[]> {
    return this.reviewRepository.findAll();
  }

  async findById(id: string): Promise<Review> {
    const review = await this.reviewRepository.findById(id);
    if (!review) throw new NotFoundError('review');
    return review;
  }

  async create(data: Review): Promise<Review> {
    return this.reviewRepository.insert(data);
  }
}
