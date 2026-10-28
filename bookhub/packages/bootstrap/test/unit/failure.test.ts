import { describe, expect, it } from "vitest";
import { defineFailure, failureText } from "../../src/index";

class FirstError extends Error {
  constructor(readonly detail: string) {
    super(detail);
    this.name = "FirstError";
  }
}

class SecondError extends FirstError {}

describe("failureText", () => {
  it("gives the text of the first failure that matches", () => {
    const failures = [
      defineFailure(FirstError, (error) => `first ${error.detail}`),
      defineFailure(SecondError, (error) => `second ${error.detail}`),
    ];

    expect(failureText(failures, new SecondError("x"))).toBe("first x");
  });

  it("gives undefined when no failure matches", () => {
    const failures = [defineFailure(FirstError, (error) => error.detail)];

    expect(failureText(failures, new Error("other"))).toBeUndefined();
    expect(failureText(failures, "not an error")).toBeUndefined();
    expect(failureText([], new FirstError("x"))).toBeUndefined();
  });

});
