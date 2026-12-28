import { expect, test } from "vitest";
import { linesFor } from "./lines.ts";

test("a single word gets one line, and a longer answer enough lines to be read whole", () => {
  expect([15, 20, 24, 40, 60].map(linesFor)).toEqual([1, 1, 2, 2, 3]);
});

test("the field leaves room for the question, however long an answer may be", () => {
  expect(linesFor(120)).toBe(3);
});
