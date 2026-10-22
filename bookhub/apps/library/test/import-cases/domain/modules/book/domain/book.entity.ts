import { createBook } from "../application/create-book.command-handler";
import { memoryBookRepository } from "../infrastructure/persistence/memory-book.repository";

export const bookEntity = [createBook, memoryBookRepository];
