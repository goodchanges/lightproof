import { expect, test } from "vitest";
import { statusBoardFace } from "./StatusBoard";

test.each([
  ["on", "LIGHT ON", "#87c7a5"],
  ["off", "LIGHT GONE", "#cb8a7c"],
  ["unknown", "UNKNOWN", "#d4d4d8"],
] as const)("the %s board has the correct text and colour", (state, text, color) => {
  expect(statusBoardFace(state)).toEqual({ text, color });
});
