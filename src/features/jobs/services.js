import { searchMockJobs } from "./mocks";

/**
 * Tìm tin đang đăng. query là chuỗi như "keyword=react&page=2".
 * API thật: return apiClient(`/api/v1/jobs?${query}`);
 */
export async function getJobs(query) {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return searchMockJobs(new URLSearchParams(query));
}
