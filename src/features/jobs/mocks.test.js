import assert from "node:assert/strict";
import { test } from "node:test";
import { createMockJob, searchMockJobs, submitMockJob, updateMockJob } from "./mocks.js";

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

test("tin nháp được lưu trước khi gửi duyệt và không xuất hiện trong tìm kiếm công khai", () => {
  const draft = createMockJob({
    title: "Tin chờ kiểm duyệt",
    description: "Mô tả",
    skills: ["React"],
    requirements: [{ content: "Biết React", isRequired: true }],
    workSchedule: "Thứ 2 đến thứ 6",
    employmentType: "FULL_TIME",
    workMode: "REMOTE",
    location: null,
    isSalaryNegotiable: true,
    salaryMin: null,
    salaryMax: null,
    deadline: "2099-12-31T16:59:59.000Z",
  });
  assert.equal(draft.status, "DRAFT");

  const saved = updateMockJob(draft.jobId, { ...draft, title: "Tin đã lưu" });
  assert.equal(saved.status, "DRAFT");
  assert.equal(submitMockJob(draft.jobId).status, "PENDING_REVIEW");
  assert.equal(search("keyword=Tin%20đã%20lưu").totalItems, 0);
});
