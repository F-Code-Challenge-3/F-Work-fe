import assert from "node:assert/strict";
import { test } from "node:test";
import { searchMockJobs } from "./mocks.js";

const search = (query) => searchMockJobs(new URLSearchParams(query));

test("kết quả thỏa tất cả bộ lọc (UC-09/AC-2)", () => {
  const { items } = search("skill=react&workMode=HYBRID&employmentType=INTERNSHIP");
  assert.deepEqual(items.map((job) => job.title), ["Frontend Intern"]);
});

test("lọc lương vẫn giữ tin thỏa thuận (UC-09/AC-3)", () => {
  const { items } = search("minSalary=45000000");
  assert.deepEqual(items.map((job) => job.title), ["AI Engineer", "DevOps Engineer"]);
});

test("phân trang", () => {
  assert.equal(search("").items.length, 6);
  assert.equal(search("page=2").items.length, 2);
  assert.equal(search("").totalPages, 2);
});
