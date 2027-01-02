import { ApiError } from "../../lib/apiClient.js";

const inDays = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
const PAGE_SIZE = 6;
const MOCK_RECRUITER_JOBS = new Map();
let nextMockJobId = 1;
const MOCK_RECRUITER_COMPANY = {
  companyId: "mock-company-1",
  name: "Công ty TNHH Công nghệ F-Tech Việt Nam",
  status: "APPROVED",
  address: "TP. Hồ Chí Minh",
  website: null,
  description: null,
};

// [tiêu đề, công ty, kỹ năng, loại hình, hình thức, địa điểm, lương min, lương max (triệu), còn mấy ngày]
const ROWS = [
  ["Frontend Intern", "Sao Mai Tech", ["React", "JavaScript"], "INTERNSHIP", "HYBRID", "TP. Hồ Chí Minh", 4, 6, 12],
  ["Backend Developer (.NET)", "Lạc Việt Digital", ["C#", ".NET", "PostgreSQL"], "FULL_TIME", "ONSITE", "Đà Nẵng", 18, 30, 5],
  ["AI Engineer", "Hướng Dương AI", ["Python", "RAG"], "FULL_TIME", "REMOTE", null, 30, 50, 20],
  ["QA Tester bán thời gian", "Sao Mai Tech", ["Playwright", "SQL"], "PART_TIME", "REMOTE", null, 6, 9, 3],
  ["DevOps Engineer", "Mekong Cloud", ["Docker", "Linux"], "FULL_TIME", "HYBRID", "TP. Hồ Chí Minh", null, null, 15],
  ["Mobile Developer", "Bến Thành Soft", ["Flutter", "Dart"], "FULL_TIME", "ONSITE", "TP. Hồ Chí Minh", 20, 32, 9],
  ["Data Analyst Intern", "Hướng Dương AI", ["SQL", "Python"], "INTERNSHIP", "ONSITE", "Hà Nội", 5, 7, 6],
  ["Fullstack Developer", "Mekong Cloud", ["React", "C#", ".NET"], "FULL_TIME", "FLEXIBLE", "Đà Nẵng", 25, 40, 18],
];

const MOCK_JOBS = ROWS.map(
  ([title, companyName, skills, employmentType, workMode, location, min, max, days], index) => ({
    jobId: `j${index + 1}`,
    title,
    companyName,
    skills,
    employmentType,
    workMode,
    location,
    salaryMin: min && min * 1_000_000,
    salaryMax: max && max * 1_000_000,
    deadline: inDays(days),
  }),
);

const contains = (text, part) => (text ?? "").toLowerCase().includes(part.trim().toLowerCase());

export function searchMockJobs(params) {
  const get = (name) => params.get(name) ?? "";
  const minSalary = Number(get("minSalary"));

  const matches = MOCK_JOBS.filter(
    (job) =>
      (contains(job.title, get("keyword")) || contains(job.companyName, get("keyword"))) &&
      (!get("skill") || job.skills.some((skill) => contains(skill, get("skill")))) &&
      (!get("employmentType") || job.employmentType === get("employmentType")) &&
      (!get("workMode") || job.workMode === get("workMode")) &&
      (!get("location") || contains(job.location, get("location"))) &&
      // Tin thỏa thuận vẫn hiện khi lọc lương (UC-09/AC-3).
      (!minSalary || job.salaryMax == null || job.salaryMax >= minSalary),
  );

  const page = Math.max(1, Number(get("page")) || 1);
  return {
    items: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    page,
    pageSize: PAGE_SIZE,
    totalItems: matches.length,
    totalPages: Math.ceil(matches.length / PAGE_SIZE),
  };
}

export function getMockRecruiterCompany() {
  return { ...MOCK_RECRUITER_COMPANY };
}

const copyJob = (job) => ({
  ...job,
  skills: [...job.skills],
  requirements: job.requirements.map((requirement) => ({ ...requirement })),
});

export function createMockJob(payload) {
  const job = {
    jobId: `mock-job-${nextMockJobId++}`,
    ...payload,
    status: "DRAFT",
    company: {
      name: "Doanh nghiệp của bạn",
      address: null,
      website: null,
      description: null,
    },
  };
  MOCK_RECRUITER_JOBS.set(job.jobId, job);
  return copyJob(job);
}

export function updateMockJob(jobId, payload) {
  const job = MOCK_RECRUITER_JOBS.get(jobId);
  if (!job) {
    throw new ApiError({ status: 404, errorCode: "JOB_NOT_FOUND", message: "Job not found." });
  }
  if (!["DRAFT", "REJECTED"].includes(job.status)) {
    throw new ApiError({ status: 409, errorCode: "INVALID_STATUS", message: "Job cannot be edited." });
  }

  const updatedJob = { ...job, ...payload };
  MOCK_RECRUITER_JOBS.set(jobId, updatedJob);
  return copyJob(updatedJob);
}

export function submitMockJob(jobId) {
  const job = MOCK_RECRUITER_JOBS.get(jobId);
  if (!job) {
    throw new ApiError({ status: 404, errorCode: "JOB_NOT_FOUND", message: "Job not found." });
  }
  if (!["DRAFT", "REJECTED"].includes(job.status)) {
    throw new ApiError({ status: 409, errorCode: "INVALID_STATUS", message: "Job cannot be submitted." });
  }

  const submittedJob = { ...job, status: "PENDING_REVIEW" };
  MOCK_RECRUITER_JOBS.set(jobId, submittedJob);
  return copyJob(submittedJob);
}
