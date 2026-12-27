import { describe, expect, it } from "vitest";
import { dayTitle, isSameMonth, monthOf, shiftMonth } from "./calendar";

describe("calendar browsing month", () => {
  it("flipping months never changes the selected day", () => {
    const selectedKey = "2026-12-27";
    let browse = monthOf(selectedKey);
    browse = shiftMonth(browse, 2); // flip to February
    expect(browse).toEqual({ year: 2027, month: 2 });
    expect(selectedKey).toBe("2026-12-27"); // today's tasks stay put
    expect(isSameMonth(browse, monthOf(selectedKey))).toBe(false);
  });

  it("shiftMonth wraps across years both ways", () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2027, month: 1 }, -1)).toEqual({ year: 2026, month: 12 });
    expect(shiftMonth({ year: 2026, month: 12 }, 0)).toEqual({ year: 2026, month: 12 });
  });

  it("isSameMonth detects the current month for 回到本月", () => {
    expect(isSameMonth({ year: 2026, month: 12 }, monthOf("2026-12-27"))).toBe(true);
    expect(isSameMonth({ year: 2027, month: 2 }, monthOf("2026-12-27"))).toBe(false);
  });
});

describe("dayTitle", () => {
  it("names today plainly and other days with their date", () => {
    expect(dayTitle("2026-12-27", "2026-12-27")).toBe("今天的任務");
    // 2027-02-15 is a Monday; an empty day still says which day it is.
    expect(dayTitle("2027-02-15", "2026-12-27")).toBe("2 月 15 日（週一）的任務");
  });
});
