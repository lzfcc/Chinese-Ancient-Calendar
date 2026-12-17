import { describe, expect, it } from "vitest";
import Para from "../../src/Cal/parameter/calendars.mjs";
import { CalendarType } from "../../src/calc/core/calendar-type.js";

describe("CalendarType", () => {
  it("覆蓋 calendars.mjs 中出現的每一個 Type，且數值不重複", () => {
    const used = new Set(
      Object.values(Para)
        .map((p) => p?.Type)
        .filter((t) => t !== undefined)
    );
    const defined = Object.values(CalendarType);
    expect(new Set(defined).size).toBe(defined.length);
    expect([...used].sort((a, b) => a - b)).toEqual(
      [...defined].sort((a, b) => a - b)
    );
  });
});
