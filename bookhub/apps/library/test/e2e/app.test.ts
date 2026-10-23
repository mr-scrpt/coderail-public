import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { afterAll, beforeAll, it } from "vitest";
import { startApp } from "./support/app";
import { TITLE_STATUS_NOT_FOUND, expectProblem } from "./support/problem";

let app: INestApplication;

beforeAll(async () => {
  app = await startApp();
});

afterAll(async () => {
  await app.close();
});

it("GET /nope 404", async () => {
  expectProblem(await request(app.getHttpServer()).get("/nope"), {
    status: 404,
    title: TITLE_STATUS_NOT_FOUND,
    reason: "ROUTE_NOT_FOUND",
    instance: "/nope",
  });
});
