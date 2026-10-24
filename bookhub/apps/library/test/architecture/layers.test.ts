import { ESLint } from "eslint";
import { beforeAll, expect, it } from "vitest";
import {
  WORKSPACE_ROOT,
  caseNames,
  enterWorkspace,
  expectViolations,
  lintLayerCase,
  violation,
} from "./support/eslint";
import type { Violation } from "./support/eslint";

const DEPENDENCIES = "boundaries/dependencies";
const UNKNOWN_FILES = "boundaries/no-unknown-files";
const UNKNOWN_DEPENDENCIES = "boundaries/no-unknown-dependencies";
const RESTRICTED_IMPORTS = "no-restricted-imports";

const UNKNOWN_FILE = "File does not match any file pattern and does not belong to any known element";
const UNKNOWN_DEPENDENCY = "Dependencies to unknown elements and files are not allowed";
const RESTRICTED = (specifier: string, rule = "project-entry"): string =>
  `'${specifier}' import is restricted from being used by a pattern. ${rule}:`;

const BOOK = "src/modules/book";
const LOAN = "src/modules/loan";
const BOOK_ENTITY = `${BOOK}/domain/book.entity.ts`;
const CREATE_BOOK = `${BOOK}/application/create-book.command-handler.ts`;
const MEMORY_BOOK = `${BOOK}/infrastructure/persistence/memory-book.repository.ts`;
const BOOK_CONTROLLER = `${BOOK}/api/book.controller.ts`;

// The same files and the same imports as in the goldens of the former hand-written import check (D086); the rule name is at the start of the message.
const CASES: { name: string; expected: Violation[] }[] = [
  {
    name: "outside-table",
    expected: [
      violation(`${BOOK}/book.helper.ts`, 1, UNKNOWN_FILES, UNKNOWN_FILE),
      violation("src/shared/kernel/result.ts", 1, UNKNOWN_FILES, UNKNOWN_FILE),
    ],
  },
  {
    name: "package",
    expected: [
      violation(BOOK_CONTROLLER, 1, DEPENDENCIES, "package:"),
      violation(CREATE_BOOK, 1, DEPENDENCIES, "package:"),
      violation(BOOK_ENTITY, 1, DEPENDENCIES, "package:"),
    ],
  },
  {
    name: "unresolved",
    // The sample imports are written over several lines: ESLint points at the path line, while the line-by-line GSD import check does not touch the sample.
    expected: [
      violation(BOOK_ENTITY, 3, UNKNOWN_DEPENDENCIES, UNKNOWN_DEPENDENCY),
      violation(CREATE_BOOK, 4, UNKNOWN_DEPENDENCIES, UNKNOWN_DEPENDENCY),
    ],
  },
  {
    name: "cross-module",
    expected: [
      violation(`${LOAN}/api/loan.controller.ts`, 1, DEPENDENCIES, "cross-module:"),
      violation(`${LOAN}/application/create-loan.command-handler.ts`, 1, DEPENDENCIES, "cross-module:"),
    ],
  },
  {
    name: "api",
    expected: [violation(BOOK_CONTROLLER, 1, DEPENDENCIES, "api:"), violation(BOOK_CONTROLLER, 2, DEPENDENCIES, "api:")],
  },
  {
    name: "api-only-from-module",
    expected: [
      violation(CREATE_BOOK, 1, DEPENDENCIES, "api-only-from-module:"),
      violation(BOOK_ENTITY, 1, DEPENDENCIES, "api-only-from-module:"),
      violation(MEMORY_BOOK, 1, DEPENDENCIES, "api-only-from-module:"),
    ],
  },
  {
    name: "domain",
    expected: [violation(BOOK_ENTITY, 1, DEPENDENCIES, "domain:"), violation(BOOK_ENTITY, 2, DEPENDENCIES, "domain:")],
  },
  {
    name: "application",
    expected: [
      violation(CREATE_BOOK, 1, DEPENDENCIES, "application:"),
      violation(CREATE_BOOK, 2, DEPENDENCIES, "application:"),
    ],
  },
  {
    name: "infrastructure",
    expected: [
      violation(MEMORY_BOOK, 1, DEPENDENCIES, "infrastructure:"),
      violation(MEMORY_BOOK, 2, DEPENDENCIES, "infrastructure:"),
    ],
  },
  {
    name: "adjacent-adapter",
    expected: [violation(MEMORY_BOOK, 1, DEPENDENCIES, "adjacent-adapter:")],
  },
  {
    name: "project-package",
    expected: [
      violation(BOOK_CONTROLLER, 1, DEPENDENCIES, "project-package:"),
      violation(CREATE_BOOK, 1, DEPENDENCIES, "project-package:"),
      violation(CREATE_BOOK, 2, DEPENDENCIES, "project-package:"),
      violation(BOOK_ENTITY, 1, DEPENDENCIES, "project-package:"),
      violation(MEMORY_BOOK, 1, DEPENDENCIES, "project-package:"),
    ],
  },
  {
    name: "project-entry",
    expected: [
      violation("src/app.ts", 1, RESTRICTED_IMPORTS, RESTRICTED("@packages/core/src/result")),
      violation(
        "src/bootstrap/config/app-config.ts",
        1,
        RESTRICTED_IMPORTS,
        RESTRICTED("@packages/persistence-memory/dist/src/index"),
      ),
      violation(`${BOOK}/book.module.ts`, 1, RESTRICTED_IMPORTS, RESTRICTED("@packages/transport-http/src/app-error.filter")),
      violation(BOOK_ENTITY, 1, RESTRICTED_IMPORTS, RESTRICTED("@packages/core/src/result")),
      // The testing subpath is open to tests only: src does not take it. Its file dist/src/testing/… is not part of any boundaries element,,
      // so the same line is also flagged as an unknown dependency.
      violation("src/main.ts", 1, UNKNOWN_DEPENDENCIES, UNKNOWN_DEPENDENCY),
      violation("src/main.ts", 1, RESTRICTED_IMPORTS, RESTRICTED("@packages/persistence-postgres/testing")),
    ],
  },
  {
    // Line 1 of book.module.ts is its own @apps/library/…, it is allowed and not flagged as a violation.
    name: "app-entry",
    expected: [
      violation(
        "src/app.ts",
        1,
        RESTRICTED_IMPORTS,
        RESTRICTED("@apps/notification/modules/notification/notification.module", "app-entry"),
      ),
      violation("src/bootstrap/config/app-config.ts", 1, RESTRICTED_IMPORTS, RESTRICTED("@apps/notification", "app-entry")),
      violation(
        `${BOOK}/book.module.ts`,
        2,
        RESTRICTED_IMPORTS,
        RESTRICTED("@apps/notification/modules/notification/notifier", "app-entry"),
      ),
    ],
  },
];

let eslint: ESLint;

beforeAll(() => {
  enterWorkspace();
  // Part boundaries are checked by workspace.test.ts; here only the layer rules inside the app.
  eslint = new ESLint({
    cwd: WORKSPACE_ROOT,
    ignore: false,
    overrideConfig: { rules: { "@nx/enforce-module-boundaries": "off" } },
  });
});

it("a directory per rule, no extras", () => {
  expect(caseNames("layers")).toEqual(CASES.map((item) => item.name).sort());
});

it.each(CASES)("$name", async ({ name, expected }) => {
  expectViolations(await lintLayerCase(eslint, name), expected);
});
