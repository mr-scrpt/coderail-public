export const BOOK_ROUTES = {
  collection: "books",
  item: ":id",
  events: ":id/events",
  withdraw: ":id\\:withdraw",
} as const;
