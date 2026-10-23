import { fileURLToPath } from "node:url";
import remarkValidateLinks from "remark-validate-links";

// Paths in documents are checked from the repository root (D096); repository: false — no git remote is needed.
const root = fileURLToPath(new URL("../../..", import.meta.url));

export default {
  plugins: [[remarkValidateLinks, { repository: false, root }]],
};
