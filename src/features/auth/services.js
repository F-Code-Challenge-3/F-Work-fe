import { ApiError } from "../../lib/apiClient";
import { addMockAccount, findMockAccount, isValidMockPassword, wait } from "./mocks";

// Đang dùng dữ liệu giả. Khi BE xong, thay thân từng hàm bằng dòng ghi ở "API thật".
const MOCK_SESSION_KEY = "fwork.mockSession";

const toSession = (account) => ({ accessToken: "mock-token", account });

/** API thật: return apiClient("/api/v1/auth/register", { method: "POST", body: { fullName, email, password } }); */
export async function register({ fullName, email, password }) {
  await wait();
  if (findMockAccount(email)) {
    throw new ApiError({
      status: 409,
      errorCode: "EMAIL_ALREADY_USED",
      message: "Email is already used.",
      errors: [{ field: "email", message: "Email này đã được sử dụng." }],
    });
  }
  addMockAccount({ fullName, email, password });
  return null;
}

/** API thật: return apiClient("/api/v1/auth/login", { method: "POST", body: { email, password } }); */
export async function login({ email, password }) {
  await wait();
  const account = findMockAccount(email);
  if (!account || !isValidMockPassword(email, password)) {
    throw new ApiError({ status: 401, errorCode: "INVALID_CREDENTIALS", message: "Invalid credentials." });
  }
  sessionStorage.setItem(MOCK_SESSION_KEY, email.trim().toLowerCase());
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
