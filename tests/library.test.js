import assert from "node:assert/strict";
import test from "node:test";

process.env.TZ = "Asia/Ulaanbaatar";
const { addDaysISO, formatDate } = await import("../src/lib/library.js");

test("addDaysISO adds calendar days without timezone drift", () => {
  assert.equal(addDaysISO(14, "2026-12-08"), "2026-12-22");
  assert.equal(addDaysISO(-6, "2026-12-08"), "2026-12-02");
});

test("formatDate keeps ISO calendar dates in the local calendar day", () => {
  process.env.TZ = "America/Los_Angeles";
  const options = { year: "numeric", month: "2-digit", day: "2-digit" };
  const expected = new Date("2026-12-08T00:00:00").toLocaleDateString("mn-MN", options);
  assert.equal(formatDate("2026-12-08"), expected);
});
