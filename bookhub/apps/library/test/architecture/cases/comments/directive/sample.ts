// eslint-disable-next-line no-restricted-imports
import { ok } from "@packages/core/src/result";
/* eslint-disable no-restricted-imports */
import { err } from "@packages/core/src/result";
/* eslint-enable no-restricted-imports */

export const results = [ok, err];

// @ts-expect-error the sample keeps a type error under the directive
export const value: number = "text";

// An ordinary comment next to the directives.
export const LIMIT = 10;
