const TIME_ZONE = "Asia/Ho_Chi_Minh";
const DAY_MS = 24 * 60 * 60 * 1000;

const toMillions = (vnd) => (vnd / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 });

/** 8000000, 12000000 → "8 – 12 triệu". Không có lương nghĩa là thỏa thuận (BR-013). */
export function formatSalary(min, max) {
  if (min == null || max == null) return "Thỏa thuận";
  if (min === max) return `${toMillions(min)} triệu`;
  return `${toMillions(min)} – ${toMillions(max)} triệu`;
}

/** BE trả giờ UTC, hiển thị theo giờ Việt Nam. */
export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("vi-VN", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDeadline(isoDate, now = Date.now()) {
  const remaining = new Date(isoDate).getTime() - now;
  if (remaining <= 0) return "Đã hết hạn";
  const days = Math.floor(remaining / DAY_MS);
  if (days === 0) return "Còn chưa tới 1 ngày";
  return days <= 7 ? `Còn ${days} ngày` : `Hạn ${formatDate(isoDate)}`;
}
