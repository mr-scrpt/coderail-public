import { createBook } from "../application/create-book.command-handler";
import { bookDto } from "./book.dto";

export const bookController = [createBook, bookDto];
