import { createMockJob, getMockRecruiterCompany, searchMockJobs, submitMockJob, updateMockJob } from "./mocks";

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Tìm tin đang đăng. query là chuỗi như "keyword=react&page=2".
 * API thật: return apiClient(`/api/v1/jobs?${query}`);
 */
export async function getJobs(query) {
  await wait();
  return searchMockJobs(new URLSearchParams(query));
}

/** API thật: return apiClient("/api/v1/recruiter/company"); */
export async function getRecruiterCompany() {
  await wait();
  return getMockRecruiterCompany();
}

/** API thật: return apiClient("/api/v1/recruiter/jobs", { method: "POST", body: payload }); */
export async function createJob(payload) {
  await wait();
  return createMockJob(payload);
}

/** API thật: return apiClient(`/api/v1/recruiter/jobs/${jobId}`, { method: "PUT", body: payload }); */
export async function updateJob(jobId, payload) {
  await wait();
  return updateMockJob(jobId, payload);
}

/** API thật: return apiClient(`/api/v1/recruiter/jobs/${jobId}/submit`, { method: "POST" }); */
export async function submitJob(jobId) {
  await wait();
  return submitMockJob(jobId);
}
