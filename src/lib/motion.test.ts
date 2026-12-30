import { describe, expect, it } from "vitest";
import {
  SECTION_HEADING_IDS,
  SECTION_LABELS,
  SECTION_ORDER,
} from "./motion";

describe("motion navigation constants", () => {
  it("keeps every section order entry mapped to a label and heading entry", () => {
    for (const id of SECTION_ORDER) {
      expect(SECTION_LABELS[id]).toBeTruthy();
      expect(id in SECTION_HEADING_IDS).toBe(true);
    }
  });

  it("maps top to null heading and other sections to heading-<id>", () => {
    expect(SECTION_HEADING_IDS.top).toBeNull();
    for (const id of SECTION_ORDER) {
      if (id !== "top") {
        expect(SECTION_HEADING_IDS[id]).toBe(`heading-${id}`);
      }
    }
  });
});
