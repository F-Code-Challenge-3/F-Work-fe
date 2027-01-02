export function createEmptyJobForm() {
  return {
    title: "",
    description: "",
    skills: [],
    requirements: [{ id: "requirement-1", content: "", isRequired: true }],
    workSchedule: "",
    employmentType: "",
    workMode: "",
    location: "",
    isSalaryNegotiable: false,
    salaryMin: "",
    salaryMax: "",
    deadline: "",
  };
}

export function validateJobForm(form, mode = "submit", now = Date.now()) {
  const errors = {};
  const title = form.title.trim();

  if (!title) errors.title = "Nhập tiêu đề tin tuyển dụng";
  else if (title.length > 150) errors.title = "Tiêu đề tối đa 150 ký tự";
  if (mode === "draft") return errors;

  if (!form.description.trim()) errors.description = "Nhập mô tả công việc";
  else if (form.description.trim().length > 5000) errors.description = "Mô tả tối đa 5000 ký tự";

  if (form.skills.length === 0) errors.skills = "Thêm ít nhất một kỹ năng";
  else if (form.skills.length > 20) errors.skills = "Tối đa 20 kỹ năng";
  form.skills.forEach((skill, index) => {
    if (!skill.trim()) errors[`skills[${index}]`] = "Nhập tên kỹ năng";
    else if (skill.trim().length > 50) errors[`skills[${index}]`] = "Mỗi kỹ năng tối đa 50 ký tự";
  });

  if (form.requirements.length === 0) errors.requirements = "Thêm ít nhất một yêu cầu";
  else if (form.requirements.length > 20) errors.requirements = "Tối đa 20 yêu cầu";
  form.requirements.forEach((requirement, index) => {
    if (!requirement.content.trim()) errors[`requirements[${index}].content`] = "Nhập nội dung yêu cầu";
    else if (requirement.content.trim().length > 300) {
      errors[`requirements[${index}].content`] = "Mỗi yêu cầu tối đa 300 ký tự";
    }
  });

  if (!form.workSchedule.trim()) errors.workSchedule = "Nhập thời gian làm việc";
  else if (form.workSchedule.trim().length > 200) errors.workSchedule = "Thời gian làm việc tối đa 200 ký tự";

  if (!form.employmentType) errors.employmentType = "Chọn loại hình làm việc";
  if (!form.workMode) errors.workMode = "Chọn hình thức làm việc";
  if (["ONSITE", "HYBRID"].includes(form.workMode) && !form.location.trim()) {
    errors.location = "Nhập địa điểm làm việc";
  } else if (form.location.trim().length > 200) {
    errors.location = "Địa điểm tối đa 200 ký tự";
  }

  if (!form.isSalaryNegotiable) {
    const salaryMin = Number(form.salaryMin);
    const salaryMax = Number(form.salaryMax);
    if (!form.salaryMin || !Number.isFinite(salaryMin) || salaryMin <= 0) {
      errors.salaryMin = "Lương tối thiểu phải lớn hơn 0";
    }
    if (!form.salaryMax || !Number.isFinite(salaryMax) || salaryMax <= 0) {
      errors.salaryMax = "Lương tối đa phải lớn hơn 0";
    }
    if (!errors.salaryMin && !errors.salaryMax && salaryMin > salaryMax) {
      errors.salaryMin = "Lương tối thiểu không được lớn hơn lương tối đa";
      errors.salaryMax = "Lương tối đa phải bằng hoặc lớn hơn lương tối thiểu";
    }
  }

  if (!form.deadline) {
    errors.deadline = "Chọn hạn nhận hồ sơ";
  } else {
    const deadline = new Date(`${form.deadline}T23:59:59+07:00`);
    if (Number.isNaN(deadline.getTime()) || deadline.getTime() <= now) {
      errors.deadline = "Hạn nhận hồ sơ phải là ngày trong tương lai";
    }
  }

  return errors;
}

export function toJobPayload(form) {
  const deadline = form.deadline ? new Date(`${form.deadline}T23:59:59+07:00`).toISOString() : null;
  const isSalaryNegotiable = Boolean(form.isSalaryNegotiable);

  return {
    title: form.title.trim(),
    description: form.description.trim() || null,
    skills: form.skills.map((skill) => skill.trim()).filter(Boolean),
    requirements: form.requirements
      .filter((requirement) => requirement.content.trim())
      .map(({ content, isRequired }) => ({ content: content.trim(), isRequired })),
    workSchedule: form.workSchedule.trim() || null,
    employmentType: form.employmentType || null,
    workMode: form.workMode || null,
    location: form.location.trim() || null,
    isSalaryNegotiable,
    salaryMin: isSalaryNegotiable || !form.salaryMin ? null : Number(form.salaryMin),
    salaryMax: isSalaryNegotiable || !form.salaryMax ? null : Number(form.salaryMax),
    deadline,
  };
}
