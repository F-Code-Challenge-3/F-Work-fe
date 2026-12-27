const BASE_URL = import.meta.env?.VITE_API_URL ?? "";

let accessToken = null;
let handleUnauthorized = () => {};

export function setAccessToken(token) {
  accessToken = token;
}

export function setUnauthorizedHandler(handler) {
  handleUnauthorized = handler;
}

export class ApiError extends Error {
  constructor({ status, errorCode, message, errors = [], traceId }) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
    this.errors = errors;
    this.traceId = traceId;
  }
}

/** Gọi BE và trả về phần `value` của response. Lỗi thì ném ApiError. */
export async function apiClient(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;
  const headers = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  // Gửi file thì trình duyệt tự đặt Content-Type.
  if (body && !isForm) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      credentials: "include",
      body: isForm || !body ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError({ status: 0, errorCode: "NETWORK_ERROR", message: "Không kết nối được máy chủ." });
  }

  if (response.status === 204) return undefined;
  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.isSuccess) {
    if (response.status === 401 && accessToken) handleUnauthorized();
    throw new ApiError({
      status: response.status,
      errorCode: payload?.errorCode ?? "INVALID_RESPONSE",
      message: payload?.message ?? "Máy chủ trả về dữ liệu không đúng khuôn.",
      errors: payload?.errors ?? [],
      traceId: payload?.traceId,
    });
  }
  return payload.value;
}
