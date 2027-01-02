import assert from "node:assert/strict";
import { test } from "node:test";
import { createEmptyJobForm, toJobPayload, validateJobForm } from "./jobForm.js";

function validForm(overrides = {}) {
  return {
    ...createEmptyJobForm(),
    title: "Frontend Developer",
    description: "Xây dựng sản phẩm web.",
    skills: ["React"],
    requirements: [{ id: "requirement-1", content: "Có kinh nghiệm React", isRequired: true }],
    workSchedule: "Thứ 2 đến thứ 6",
    employmentType: "FULL_TIME",
    workMode: "REMOTE",
    salaryMin: "20000000",
    salaryMax: "30000000",
    deadline: "2099-12-31",
    ...overrides,
  };
}

test("lưu nháp chỉ yêu cầu tiêu đề và giới hạn độ dài", () => {
  assert.deepEqual(validateJobForm(createEmptyJobForm(), "draft"), { title: "Nhập tiêu đề tin tuyển dụng" });
  assert.deepEqual(validateJobForm({ title: "Tin hợp lệ" }, "draft"), {});
  assert.equal(validateJobForm({ title: "x".repeat(151) }, "draft").title, "Tiêu đề tối đa 150 ký tự");
});

test("gửi duyệt cho phép REMOTE không có địa điểm và chặn min lương lớn hơn max", () => {
  assert.deepEqual(validateJobForm(validForm(), "submit", new Date("2027-01-03T00:00:00Z").getTime()), {});

  const errors = validateJobForm(validForm({ salaryMin: "40000000" }), "submit");
  assert.match(errors.salaryMin, /không được lớn hơn/);
  assert.ok(errors.salaryMax);
});

test("ONSITE cần địa điểm; thỏa thuận bỏ qua hai trường lương", () => {
  const onsiteErrors = validateJobForm(validForm({ workMode: "ONSITE", location: "" }), "submit");
  assert.equal(onsiteErrors.location, "Nhập địa điểm làm việc");

  const form = validForm({ isSalaryNegotiable: true, salaryMin: "", salaryMax: "" });
  assert.deepEqual(validateJobForm(form, "submit"), {});
  const payload = toJobPayload(form);
  assert.equal(payload.salaryMin, null);
  assert.equal(payload.salaryMax, null);
  assert.equal(payload.isSalaryNegotiable, true);
});

test("hạn nhận hồ sơ gửi lên hết ngày theo múi giờ Việt Nam", () => {
  const payload = toJobPayload(validForm({ deadline: "2027-02-01" }));
  assert.equal(payload.deadline, "2027-02-01T16:59:59.000Z");
});
