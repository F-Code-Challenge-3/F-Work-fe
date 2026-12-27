// Mã trạng thái giống hệt business/state-machine.md trong F-Work-document.
// tone: neutral (chờ), info (đang làm), warning (cần người dùng làm gì đó), success, danger.

export const APPLICATION_STATUS = {
  SUBMITTED: { label: "Đã nộp", tone: "neutral" },
  SCREENING: { label: "Đang xem xét", tone: "info" },
  ASSESSMENT: { label: "Cần làm bài đánh giá", tone: "warning" },
  INTERVIEW: { label: "Phỏng vấn", tone: "info" },
  OFFERED: { label: "Có đề nghị nhận việc", tone: "warning" },
  HIRED: { label: "Đã nhận việc", tone: "success" },
  REJECTED: { label: "Không phù hợp", tone: "danger" },
  WITHDRAWN: { label: "Đã rút hồ sơ", tone: "neutral" },
  NO_AGREEMENT: { label: "Không đạt thỏa thuận", tone: "neutral" },
};

export const JOB_STATUS = {
  DRAFT: { label: "Bản nháp", tone: "neutral" },
  PENDING_REVIEW: { label: "Chờ duyệt", tone: "info" },
  PUBLISHED: { label: "Đang đăng", tone: "success" },
  REJECTED: { label: "Bị từ chối", tone: "danger" },
  HIDDEN: { label: "Bị ẩn", tone: "danger" },
  CLOSED: { label: "Đã đóng", tone: "neutral" },
};

export const VERIFICATION_STATUS = {
  NOT_SUBMITTED: { label: "Chưa gửi", tone: "neutral" },
  PENDING: { label: "Chờ duyệt", tone: "info" },
  APPROVED: { label: "Đã xác thực", tone: "success" },
  REJECTED: { label: "Bị từ chối", tone: "danger" },
};

export const AI_TASK_STATUS = {
  QUEUED: { label: "Đang chờ", tone: "neutral" },
  PROCESSING: { label: "Đang xử lý", tone: "info" },
  SUCCEEDED: { label: "Đã xong", tone: "success" },
  FAILED: { label: "Bị lỗi", tone: "danger" },
};

export const EMPLOYMENT_TYPES = {
  FULL_TIME: "Toàn thời gian",
  PART_TIME: "Bán thời gian",
  INTERNSHIP: "Thực tập",
};

export const WORK_MODES = {
  ONSITE: "On-site",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
  FLEXIBLE: "Linh hoạt",
};
