import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate, formatDeadline, formatSalary } from "./format.js";

test("formatSalary", () => {
  assert.equal(formatSalary(8_000_000, 12_500_000), "8 – 12,5 triệu");
  assert.equal(formatSalary(5_000_000, 5_000_000), "5 triệu");
  assert.equal(formatSalary(null, null), "Thỏa thuận");
});

test("formatDate đổi sang giờ Việt Nam", () => {
  assert.equal(formatDate("2027-01-12T18:00:00Z"), "13/01/2027");
});

test("formatDeadline", () => {
  const now = Date.parse("2027-01-01T00:00:00Z");
  assert.equal(formatDeadline("2026-12-31T00:00:00Z", now), "Đã hết hạn");
  assert.equal(formatDeadline("2027-01-01T05:00:00Z", now), "Còn chưa tới 1 ngày");
  assert.equal(formatDeadline("2027-01-04T00:00:00Z", now), "Còn 3 ngày");
  assert.equal(formatDeadline("2027-01-20T00:00:00Z", now), "Hạn 20/01/2027");
});
