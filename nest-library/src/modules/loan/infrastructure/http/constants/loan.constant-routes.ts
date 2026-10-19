export const LOAN_ROUTES = {
  collection: "loans",
  item: ":id",
  events: ":id/events",
  return: ":id\\:return",
  renew: ":id\\:renew",
} as const;
