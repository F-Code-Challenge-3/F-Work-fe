export const MOCK_PASSWORD = "Matkhau123";

export const MOCK_ACCOUNTS = [
  { accountId: "a1", email: "ungvien1@example.com", fullName: "Ứng Viên Một", roles: ["CANDIDATE"] },
  { accountId: "a2", email: "haivaitro@example.com", fullName: "Hai Vai Trò", roles: ["CANDIDATE", "RECRUITER"] },
  { accountId: "a3", email: "admin@example.com", fullName: "Quản Trị", roles: ["ADMIN"] },
];

export function findMockAccount(email) {
  return MOCK_ACCOUNTS.find((account) => account.email === email.trim().toLowerCase());
}

export const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
