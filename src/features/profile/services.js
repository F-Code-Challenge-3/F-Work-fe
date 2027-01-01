/**
 * services.js — Mock API layer for F-Work Candidate Profile (/profile)
 *
 * Replaces backend calls while API is not yet ready, matching the contract:
 * - UC-03/AC-1: Load & persist candidate profile (fullName, phone, bio, skills,
 *   educations[], experiences[], projects[]); empty endDate means "đến nay".
 * - UC-03/EXC-1: Field & row-level validation errors keyed by path, e.g.
 *   `experiences[0].endDate`, `educations[0].endDate`, `projects[0].endDate`.
 * - UC-03/AC-2 & BR-003 (ST-03-02): Ignore any spoofed `accountId` or `email`
 *   in update payloads; only the authenticated account's profile is mutated.
 */

const STORAGE_KEY = 'fwork_profile_v1_ungvien1';

export const CURRENT_ACCOUNT = {
  accountId: 'acc-ungvien1',
  email: 'ungvien1@example.com',
  roles: ['CANDIDATE'],
};

export const INITIAL_PROFILE_MOCK = {
  accountId: CURRENT_ACCOUNT.accountId,
  email: CURRENT_ACCOUNT.email,
  fullName: 'Nguyễn Văn A',
  phone: '0901234567',
  bio: 'Sinh viên năm 3 chuyên ngành Kỹ thuật phần mềm yêu thích phát triển giao diện React và hệ thống thiết kế, chú trọng trải nghiệm mượt mà cho người dùng.',
  skills: ['React', 'JavaScript', 'HTML/CSS', 'Figma'],
  educations: [
    {
      id: 'edu-1',
      school: 'Đại học FPT TP.HCM',
      major: 'Kỹ thuật phần mềm',
      startDate: '2023-09-01',
      endDate: '',
      description:
        'Tập trung phát triển ứng dụng web, thiết kế giao diện người dùng và làm việc nhóm theo quy trình Agile.',
    },
  ],
  experiences: [
    {
      id: 'exp-1',
      title: 'Frontend Intern',
      company: 'Sao Mai Tech',
      startDate: '2026-06-01',
      endDate: '',
      description:
        'Phát triển giao diện bảng điều khiển bằng React, phối hợp đội sản phẩm tối ưu hiệu năng và khả năng đáp ứng trên nhiều thiết bị.',
    },
    {
      id: 'exp-2',
      title: 'UI/UX Design Collaborator',
      company: 'CLB Học thuật F-Code',
      startDate: '2025-01-01',
      endDate: '2026-05-01',
      description:
        'Thiết kế wireframe và bộ thành phần Figma cho cổng thông tin sự kiện sinh viên công nghệ.',
    },
  ],
  projects: [
    {
      id: 'prj-1',
      name: 'F-Work Web App',
      role: 'UI/UX & Frontend',
      url: 'https://github.com/nguyenvana/f-work',
      startDate: '2026-08-01',
      endDate: '',
      description:
        'Xây dựng nền tảng tuyển dụng IT minh bạch, tối ưu luồng tạo hồ sơ ứng viên và bảng theo dõi tiến trình ứng tuyển.',
    },
  ],
  updatedAt: '2026-12-30T08:00:00.000Z',
};

export const SUGGESTED_SKILLS = [
  'TypeScript',
  'Tailwind CSS',
  'Git',
  'SQL',
  'Node.js',
  'REST API',
  'Docker',
];

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function delay(ms = 220) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isValidPhone(phone) {
  if (!phone) return true;
  const cleaned = phone.replace(/[\s.-]/g, '');
  return /^(\+84|0)[35789]\d{8}$/.test(cleaned) || /^\d{9,11}$/.test(cleaned);
}

function isValidHttpUrl(url) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates profile payload according to contract and returns a map of
 * field-path -> Vietnamese error message (e.g. `experiences[0].endDate`).
 */
export function validateProfilePayload(payload) {
  const errors = {};

  if (!payload.fullName || !payload.fullName.trim()) {
    errors.fullName = 'Họ và tên không được để trống.';
  } else if (payload.fullName.trim().length < 2) {
    errors.fullName = 'Họ và tên phải có ít nhất 2 ký tự.';
  }

  if (payload.phone && !isValidPhone(payload.phone.trim())) {
    errors.phone = 'Số điện thoại không hợp lệ (ví dụ: 0901234567).';
  }

  if (payload.bio && payload.bio.length > 500) {
    errors.bio = 'Giới thiệu bản thân tối đa 500 ký tự.';
  }

  const validateDateRange = (list, key, labels) => {
    (list || []).forEach((item, idx) => {
      const prefix = `${key}[${idx}]`;
      if (labels.requiredField && !(item[labels.requiredField] || '').trim()) {
        errors[`${prefix}.${labels.requiredField}`] = labels.requiredMessage;
      }
      if (item.startDate && item.endDate) {
        if (item.endDate < item.startDate) {
          errors[`${prefix}.endDate`] =
            'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.';
        }
      }
      if (key === 'projects' && item.url && !isValidHttpUrl(item.url.trim())) {
        errors[`${prefix}.url`] =
          'Đường dẫn dự án phải bắt đầu bằng http:// hoặc https://.';
      }
    });
  };

  validateDateRange(payload.educations, 'educations', {
    requiredField: 'school',
    requiredMessage: 'Vui lòng nhập tên trường / cơ sở đào tạo.',
  });

  validateDateRange(payload.experiences, 'experiences', {
    requiredField: 'title',
    requiredMessage: 'Vui lòng nhập vị trí công việc.',
  });

  validateDateRange(payload.projects, 'projects', {
    requiredField: 'name',
    requiredMessage: 'Vui lòng nhập tên dự án.',
  });

  return errors;
}

function readStoredProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(INITIAL_PROFILE_MOCK);
    const parsed = JSON.parse(raw);
    return {
      ...clone(INITIAL_PROFILE_MOCK),
      ...parsed,
      accountId: CURRENT_ACCOUNT.accountId,
      email: CURRENT_ACCOUNT.email,
    };
  } catch {
    return clone(INITIAL_PROFILE_MOCK);
  }
}

function writeStoredProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

/**
 * GET /api/v1/candidates/me/profile
 */
export async function getMyProfile() {
  await delay(140);
  return {
    status: 200,
    data: readStoredProfile(),
  };
}

/**
 * PUT /api/v1/candidates/me/profile
 * Strictly enforces read-only email & current accountId (ST-03-02).
 * Throws an error object with `{ status: 400, message, errors }` on validation failure.
 */
export async function updateMyProfile(payload) {
  await delay(260);

  // Strip accountId & email from client payload so users cannot edit email or another account (ST-03-02)
  const { accountId: _ignoredId, email: _ignoredEmail, ...safeFields } =
    payload || {};

  const errors = validateProfilePayload(safeFields);
  if (Object.keys(errors).length > 0) {
    const err = new Error('Dữ liệu hồ sơ chưa hợp lệ.');
    err.status = 400;
    err.errors = errors;
    throw err;
  }

  const normalizeItems = (items) =>
    (items || []).map((item) => ({
      ...item,
      endDate: item.endDate ? item.endDate.trim() : '',
    }));

  const savedProfile = {
    accountId: CURRENT_ACCOUNT.accountId,
    email: CURRENT_ACCOUNT.email,
    fullName: (safeFields.fullName || '').trim(),
    phone: (safeFields.phone || '').trim(),
    bio: (safeFields.bio || '').trim(),
    skills: Array.from(
      new Set((safeFields.skills || []).map((s) => s.trim()).filter(Boolean))
    ),
    educations: normalizeItems(safeFields.educations),
    experiences: normalizeItems(safeFields.experiences),
    projects: normalizeItems(safeFields.projects),
    updatedAt: new Date().toISOString(),
  };

  writeStoredProfile(savedProfile);

  return {
    status: 200,
    message: 'Đã lưu hồ sơ thành công.',
    data: clone(savedProfile),
  };
}

/**
 * Helper to reset mock profile back to initial Figma seed data.
 */
export function resetMockProfile() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return clone(INITIAL_PROFILE_MOCK);
}

/**
 * Helper: format YYYY-MM-DD -> MM/YYYY or "đến nay"
 */
export function formatMonthYear(dateStr) {
  if (!dateStr) return 'đến nay';
  const [y, m] = dateStr.split('-');
  if (!y || !m) return dateStr;
  return `${m}/${y}`;
}

export function formatYear(dateStr) {
  if (!dateStr) return 'đến nay';
  return dateStr.split('-')[0] || dateStr;
}

/**
 * Helper: calculate human-readable Vietnamese duration between startDate and endDate (or today)
 */
export function calcDurationLabel(startDate, endDate) {
  if (!startDate) return '';
  const start = new Date(`${startDate}T00:00:00`);
  const end = endDate ? new Date(`${endDate}T00:00:00`) : new Date();
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '';
  if (end < start) return '';

  let months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1;
  if (months < 1) months = 1;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (years > 0 && rem > 0) return `${years} năm ${rem} tháng`;
  if (years > 0) return `${years} năm`;
  return `${rem} tháng`;
}
