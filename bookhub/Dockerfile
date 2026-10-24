# Image of the library application (D105): a single-stage build, and the image contains only the built code
# and production dependencies. The pnpm store is in the BuildKit cache (pnpm docs, section Working with Docker),
# so a repeated build does not download the packages again.

# The same Node version as the developer has (node --version).
FROM node:26.8.2-trixie-slim AS build
# Node 25 and later does not ship corepack, so pnpm of the same version as packageManager is installed from npm.
RUN npm install -g pnpm@12.14.0
WORKDIR /repo
COPY . .
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --frozen-lockfile --store-dir /pnpm/store
RUN pnpm exec nx run @apps/library:build
# The application folder with production dependencies and the built workspace packages.
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm --filter @apps/library deploy --prod --store-dir /pnpm/store /out

FROM node:26.8.2-trixie-slim
ENV NODE_ENV=production
# The files belong to root and the process runs as node: the code in the image is read-only for it.
USER node
WORKDIR /app
COPY --from=build /out ./
# Migrations are in dist/migrations: the build copies them. The one-off migrate service runs dist/src/migrate.js.
CMD ["node", "dist/src/main.js"]
