import { describe, expect, it } from "vitest";
import { holidayOf, isWeekend } from "./holidays";

describe("holidayOf", () => {
  it("marks national holidays", () => {
    expect(holidayOf("2027-01-01")?.name).toBe("開國紀念日");
    expect(holidayOf("2026-10-10")?.name).toBe("國慶日");
    expect(holidayOf("2026-12-25")?.name).toBe("行憲紀念日");
  });

  it("marks make-up days shifted from weekend holidays", () => {
    expect(holidayOf("2026-10-09")).toEqual({ name: "國慶日補假", makeup: true });
    expect(holidayOf("2027-03-01")?.makeup).toBe(true);
    expect(holidayOf("2027-12-31")?.name).toBe("開國紀念日補假");
  });

  it("returns null on a normal workday", () => {
    expect(holidayOf("2026-12-28")).toBeNull(); // Monday
    expect(holidayOf("2027-06-10")).toBeNull();
  });
});

describe("isWeekend", () => {
  it("distinguishes weekends from weekdays", () => {
    expect(isWeekend("2026-12-26")).toBe(true); // Saturday
    expect(isWeekend("2026-12-27")).toBe(true); // Sunday
    expect(isWeekend("2026-12-28")).toBe(false); // Monday
  });
});
