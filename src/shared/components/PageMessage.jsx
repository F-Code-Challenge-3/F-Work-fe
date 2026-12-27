import styles from "./PageMessage.module.css";

/** Dùng cho đang tải, lỗi, trống, không có quyền. action là nút hoặc link. */
export function PageMessage({ title, children, action, isError = false }) {
  return (
    <div className={styles.message} role={isError ? "alert" : "status"}>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
