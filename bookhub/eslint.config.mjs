import nx from "@nx/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

export default [
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "apps/library/test/import-cases/**",
      "apps/library/test/boundary-cases/**",
    ],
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
          allow: [],
          depConstraints: [
            { sourceTag: "scope:core", onlyDependOnLibsWithTags: [] },
            { sourceTag: "scope:transport", onlyDependOnLibsWithTags: ["scope:core"] },
            { sourceTag: "scope:persistence", onlyDependOnLibsWithTags: ["scope:core"] },
            { sourceTag: "scope:messaging", onlyDependOnLibsWithTags: ["scope:core"] },
            { sourceTag: "scope:contracts", onlyDependOnLibsWithTags: ["scope:core"] },
            { sourceTag: "scope:identity", onlyDependOnLibsWithTags: [] },
            {
              sourceTag: "type:app",
              onlyDependOnLibsWithTags: [
                "scope:core",
                "scope:transport",
                "scope:persistence",
                "scope:messaging",
                "scope:contracts",
                "scope:identity",
              ],
              notDependOnLibsWithTags: ["type:app"],
            },
          ],
        },
      ],
    },
  },
];
