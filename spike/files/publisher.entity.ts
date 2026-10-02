export interface Publisher {
  id: string;
  name: string;
  country: string;
}

export const DEFAULT_PUBLISHER: Publisher = {
  id: "unknown",
  name: "Unknown",
  country: "N/A",
};
