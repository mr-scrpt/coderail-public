import { bookEntity } from "../domain/book.entity";
import {
  bookPolicy,
} from "../domain/book.policy";

export const createBook = [bookEntity, bookPolicy];
