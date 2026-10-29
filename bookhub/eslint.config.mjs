import nx from "@nx/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import boundaries from "eslint-plugin-boundaries";
import { noComments } from "../coderail/eslint-rules/no-comments.mjs";

const LAYERS = ["domain", "application", "infrastructure", "api"];
const OWN_LAYERS = ["domain", "application", "infrastructure"];
const SAME_MODULE = { module: "{{ from.element.captured.module }}" };
const ANY_LOCAL = { module: { origin: "local" } };
const ANY_PACKAGE = { module: { origin: ["external", "core"] } };
const APPS = ["library"];
const PACKAGE_ENTRY = {
  group: ["@packages/*/**"],
  message: "project-entry: an @packages/* package is imported only through the entry point",
};
const PACKAGE_TESTING_ENTRY = {
  group: ["@packages/*/**", "!@packages/*/testing"],
  message: "project-entry: an @packages/* package is imported only through the entry point, by tests also through the testing subpath",
};
const APPLICATION_FORBIDDEN_PACKAGES = [
  "express",
  "@nestjs/core",
  "@nestjs/platform-express",
  "class-validator",
  "class-transformer",
];

export default [
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "apps/library/test/architecture/cases/**",
    ],
  },
  {
    files: ["**/*.{ts,mts,mjs}"],
    languageOptions: {
      parser: tsParser,
    },
    plugins: {
      local: { rules: { "no-comments": noComments } },
    },
    rules: {
      "local/no-comments": "error",
    },
  },
  {
    files: ["**/*.ts"],
    languageOptions: {
      parser: tsParser,
    },
    plugins: {
      "@nx": nx,
    },
    rules: {
      "@nx/enforce-module-boundaries": [
        "error",
        {
          enforceBuildableLibDependency: false,
          allow: APPS.map((app) => `@apps/${app}/**`),
          depConstraints: [
            { sourceTag: "scope:core", onlyDependOnLibsWithTags: [] },
            { sourceTag: "scope:transport", onlyDependOnLibsWithTags: ["scope:core"] },
            { sourceTag: "scope:persistence", onlyDependOnLibsWithTags: ["scope:core", "scope:bootstrap"] },
            { sourceTag: "scope:messaging", onlyDependOnLibsWithTags: ["scope:core"] },
            { sourceTag: "scope:contracts", onlyDependOnLibsWithTags: ["scope:core"] },
            { sourceTag: "scope:identity", onlyDependOnLibsWithTags: [] },
            { sourceTag: "scope:bootstrap", onlyDependOnLibsWithTags: [] },
            {
              sourceTag: "type:app",
              onlyDependOnLibsWithTags: [
                "scope:core",
                "scope:transport",
                "scope:persistence",
                "scope:messaging",
                "scope:contracts",
                "scope:identity",
                "scope:bootstrap",
              ],
              notDependOnLibsWithTags: ["type:app"],
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/*/src/**/*.ts", "apps/*/test/architecture/cases/layers/*/src/**/*.ts"],
    plugins: {
      boundaries,
    },
    settings: {
      "boundaries/root-path": import.meta.dirname,
      "boundaries/elements": [
        { type: "domain", pattern: "src/modules/*/domain", capture: ["module"] },
        { type: "application", pattern: "src/modules/*/application", capture: ["module"] },
        { type: "infrastructure", pattern: "src/modules/*/infrastructure/*", capture: ["module", "adapter"] },
        { type: "infrastructure", pattern: "src/modules/*/infrastructure", capture: ["module"] },
        { type: "api", pattern: "src/modules/*/api", capture: ["module"] },
        { type: "bootstrap", pattern: "src/bootstrap" },
      ],
      "boundaries/files": [
        { category: "root", pattern: "**/src/*.ts" },
        { category: "assembly", pattern: "**/src/**/*.module.ts" },
      ],
      "boundaries/flag-as-external": {
        customSourcePatterns: ["@packages/*", "@apps/*"],
      },
      "import/resolver": {
        typescript: { project: `${import.meta.dirname}/apps/*/tsconfig.json` },
      },
    },
    rules: {
      "boundaries/no-unknown-files": "error",
      "boundaries/no-unknown-dependencies": "error",
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          checkAllOrigins: true,
          checkInternals: true,
          message: "{{ from.element.type }}: the layer does not take this import (docs/architecture.md §1)",
          policies: [
            {
              from: [{ element: { type: "bootstrap" } }, { file: { categories: ["root", "assembly"] } }],
              allow: { to: [ANY_LOCAL, ANY_PACKAGE] },
            },
            { from: { element: { type: LAYERS } }, allow: { to: ANY_PACKAGE } },
            {
              from: { element: { type: "domain" } },
              allow: { to: { element: { type: "domain", captured: SAME_MODULE } } },
            },
            {
              from: { element: { type: "application" } },
              allow: { to: { element: { type: ["domain", "application"], captured: SAME_MODULE } } },
            },
            {
              from: { element: { type: "infrastructure" } },
              allow: { to: { element: { type: ["domain", "application"], captured: SAME_MODULE } } },
            },
            {
              from: { element: { type: "infrastructure" } },
              disallow: { to: { element: { type: "infrastructure", captured: SAME_MODULE } } },
              message: "adjacent-adapter: an adapter does not take a neighboring adapter of its module",
            },
            {
              from: { element: { type: "infrastructure" } },
              allow: {
                to: {
                  element: {
                    type: "infrastructure",
                    captured: { ...SAME_MODULE, adapter: "{{ from.element.captured.adapter }}" },
                  },
                },
              },
            },
            {
              from: { element: { type: "domain" } },
              disallow: { to: { module: { origin: ["external", "core"], source: "!zod" } } },
              message: "package: domain takes only zod from libraries",
            },
            {
              from: { element: { type: ["application", "api"] } },
              disallow: { to: { module: { source: APPLICATION_FORBIDDEN_PACKAGES } } },
              message: "package: the layer does not take the edge library",
            },
            {
              from: { element: { type: LAYERS } },
              disallow: { to: { module: { source: ["@packages/*", "@apps/*"] } } },
              message: "project-package: the layer does not take this @packages/* or @apps/* package",
            },
            { from: { element: { type: LAYERS } }, allow: { to: { module: { source: "@packages/core" } } } },
            {
              from: { element: { type: "infrastructure" } },
              allow: {
                to: { module: { source: ["@packages/transport-*", "@packages/persistence-*", "@packages/identity"] } },
              },
            },
            {
              from: { element: { type: OWN_LAYERS } },
              disallow: { to: { element: { type: "api", captured: SAME_MODULE } } },
              message: "api-only-from-module: only assembly files take their own api/",
            },
            {
              from: { element: { type: "api" } },
              disallow: { to: ANY_LOCAL },
              message: "api: an api/ file does not import anything relative",
            },
            {
              from: { element: { type: LAYERS } },
              disallow: { to: { element: { captured: { module: "!{{ from.element.captured.module }}" } } } },
              message: "cross-module: import from a foreign module",
            },
          ],
        },
      ],
      "no-restricted-imports": ["error", { patterns: [PACKAGE_ENTRY] }],
    },
  },
  ...APPS.flatMap((app) => [
    { files: [`apps/${app}/**/*.ts`], rules: appImports(app, PACKAGE_ENTRY) },
    {
      files: [`apps/${app}/test/**/*.ts`],
      ignores: [`apps/${app}/test/architecture/cases/**`],
      rules: appImports(app, PACKAGE_TESTING_ENTRY),
    },
  ]),
];

function appImports(app, packageEntry) {
  return {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          packageEntry,
          {
            group: ["@apps/**", `!@apps/${app}`, `!@apps/${app}/**`],
            message: `app-entry: app ${app} does not take a foreign @apps/* app`,
          },
        ],
      },
    ],
  };
}
