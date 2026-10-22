import { appConfig } from "../../../bootstrap/config/app-config";
import { memoryBookRepository } from "../infrastructure/persistence/memory-book.repository";

export const createBook = [appConfig, memoryBookRepository];
