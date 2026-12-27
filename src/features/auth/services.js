import { ApiError } from "../../lib/apiClient";
import { findMockAccount, MOCK_PASSWORD, wait } from "./mocks";

// Đang dùng dữ liệu giả. Khi BE xong, thay thân từng hàm bằng dòng ghi ở "API thật".
const MOCK_SESSION_KEY = "fwork.mockSession";

const toSession = (account) => ({ accessToken: "mock-token", account });

/** API thật: return apiClient("/api/v1/auth/login", { method: "POST", body: { email, password } }); */
export async function login({ email, password }) {
  await wait();
  const account = findMockAccount(email);
  if (!account || password !== MOCK_PASSWORD) {
    throw new ApiError({ status: 401, errorCode: "INVALID_CREDENTIALS", message: "Invalid credentials." });
  }
  sessionStorage.setItem(MOCK_SESSION_KEY, email);
  return toSession(account);
}

/** API thật: return apiClient("/api/v1/auth/refresh", { method: "POST" }); */
export async function refreshSession() {
  const account = findMockAccount(sessionStorage.getItem(MOCK_SESSION_KEY) ?? "");
  if (!account) throw new ApiError({ status: 401, errorCode: "SESSION_EXPIRED", message: "No session." });
  return toSession(account);
}

/** API thật: return apiClient("/api/v1/auth/logout", { method: "POST" }); */
export async function logout() {
  sessionStorage.removeItem(MOCK_SESSION_KEY);
}
