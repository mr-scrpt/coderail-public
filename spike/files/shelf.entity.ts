export interface Shelf {
  id: string;
  code: string;
  capacity: number;
}

export function describeShelf(shelf: Shelf): string {
  return shelf.code + " (" + shelf.capacity + ")";
}
