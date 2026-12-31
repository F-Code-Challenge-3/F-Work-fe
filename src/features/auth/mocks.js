export const MOCK_PASSWORD = "Matkhau123";

export const MOCK_ACCOUNTS = [
  { accountId: "a1", email: "ungvien1@example.com", fullName: "Ứng Viên Một", roles: ["CANDIDATE"] },
  { accountId: "a2", email: "haivaitro@example.com", fullName: "Hai Vai Trò", roles: ["CANDIDATE", "RECRUITER"] },
  { accountId: "a3", email: "admin@example.com", fullName: "Quản Trị", roles: ["ADMIN"] },
];

// Chỉ lưu trong bộ nhớ khi chạy mock, không lưu ra localStorage/sessionStorage.
const registeredPasswords = new Map();

export function findMockAccount(email) {
  return MOCK_ACCOUNTS.find((account) => account.email === email.trim().toLowerCase());
}

export function addMockAccount({ fullName, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const account = {
    accountId: `a${MOCK_ACCOUNTS.length + 1}`,
    email: normalizedEmail,
    fullName: fullName.trim(),
    roles: ["CANDIDATE"],
  };
  MOCK_ACCOUNTS.push(account);
  registeredPasswords.set(normalizedEmail, password);
  return account;
}

export function isValidMockPassword(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  if (registeredPasswords.has(normalizedEmail)) {
    return registeredPasswords.get(normalizedEmail) === password;
  }
  return password === MOCK_PASSWORD;
}

export const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
