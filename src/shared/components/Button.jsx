import styles from "./Button.module.css";

/** variant: "primary" | "secondary" | "danger" */
export function Button({ variant = "primary", type = "button", isLoading = false, disabled, children, ...props }) {
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[variant]}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? "Đang xử lý..." : children}
    </button>
  );
}
