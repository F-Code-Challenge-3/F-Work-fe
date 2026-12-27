import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { apiClient, setAccessToken, setUnauthorizedHandler } from "./apiClient.js";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  setAccessToken(null);
  setUnauthorizedHandler(() => {});
});

function stubFetch(status, body) {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  };
  return calls;
}

test("trả về value và gửi token, JSON", async () => {
  const calls = stubFetch(200, { isSuccess: true, value: { id: 1 } });
  setAccessToken("abc");
  assert.deepEqual(await apiClient("/x", { method: "POST", body: { a: 1 } }), { id: 1 });
  assert.equal(calls[0].options.headers.Authorization, "Bearer abc");
  assert.equal(calls[0].options.body, '{"a":1}');
});

test("lỗi giữ nguyên status, errorCode và errors", async () => {
  const errors = [{ field: "email", message: "Sai" }];
  stubFetch(400, { isSuccess: false, errorCode: "VALIDATION_FAILED", message: "Sai", errors });
  await assert.rejects(apiClient("/x"), { status: 400, errorCode: "VALIDATION_FAILED", errors });
});

test("401 chỉ kết thúc phiên khi đang có token", async () => {
  let count = 0;
  setUnauthorizedHandler(() => count++);
  stubFetch(401, { isSuccess: false, errorCode: "INVALID_CREDENTIALS" });
  await assert.rejects(apiClient("/login"));
  assert.equal(count, 0);
  setAccessToken("cu");
  await assert.rejects(apiClient("/x"));
  assert.equal(count, 1);
});

test("mất mạng và response không phải JSON đều thành ApiError", async () => {
  globalThis.fetch = async () => {
    throw new TypeError("fetch failed");
  };
  await assert.rejects(apiClient("/x"), { status: 0, errorCode: "NETWORK_ERROR" });
  stubFetch(200, "<html></html>");
  await assert.rejects(apiClient("/x"), { errorCode: "INVALID_RESPONSE" });
});
