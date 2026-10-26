import { fileURLToPath } from "node:url";
import remarkValidateLinks from "remark-validate-links";

const root = fileURLToPath(new URL("../../..", import.meta.url));

export default {
  plugins: [[remarkValidateLinks, { repository: false, root }]],
};
