import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [swc.vite({ module: { type: "es6" } })],
  resolve: { tsconfigPaths: true },
  test: {
    typecheck: {
      enabled: true,
      tsconfig: "./tsconfig.json",
    },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["test/unit/**/*.test.ts"],
          typecheck: { include: ["test/unit/**/*.test.ts"] },
          environment: "node",
        },
      },
      {
        extends: true,
        test: {
          name: "contract",
          include: ["test/contract/**/*.test.ts"],
          typecheck: { include: ["test/contract/**/*.test.ts"] },
          environment: "node",
        },
      },
      {
        extends: true,
        test: {
          name: "e2e",
          include: ["test/e2e/**/*.test.ts"],
          typecheck: { include: ["test/e2e/**/*.test.ts"] },
          environment: "node",
          env: { PORT: "0", HOST: "127.0.0.1" },
        },
      },
      {
        extends: true,
        test: {
          name: "config",
          include: ["test/config/**/*.test.ts"],
          typecheck: { include: ["test/config/**/*.test.ts"] },
          environment: "node",
        },
      },
      {
        extends: true,
        test: {
          name: "architecture",
          include: ["test/architecture/**/*.test.ts"],
          exclude: ["test/architecture/cases/**"],
          typecheck: { include: ["test/architecture/**/*.test.ts"], exclude: ["test/architecture/cases/**"] },
          environment: "node",
        },
      },
    ],
  },
});
