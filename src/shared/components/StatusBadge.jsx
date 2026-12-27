import styles from "./StatusBadge.module.css";

/** group là một bảng trong shared/constants/labels.js, ví dụ APPLICATION_STATUS. */
export function StatusBadge({ status, group }) {
  const { label, tone } = group[status] ?? { label: status, tone: "neutral" };
  return <span className={`${styles.badge} ${styles[tone]}`}>{label}</span>;
}
