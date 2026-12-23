import { afterEach, describe, expect, it } from "vitest";
import { formatDate } from "@/lib/format";

const originalTz = process.env.TZ;
afterEach(() => {
  process.env.TZ = originalTz;
});

describe("formatDate", () => {
  it("prints the same day in every time zone", () => {
    for (const tz of ["UTC", "Asia/Makassar", "America/Los_Angeles"]) {
      process.env.TZ = tz;
      expect(formatDate("2026-11-11T18:00:00.000Z")).toBe("Nov 11, 2026");
      expect(formatDate("2026-11-11T00:00:00.000Z")).toBe("Nov 11, 2026");
    }
  });
});
