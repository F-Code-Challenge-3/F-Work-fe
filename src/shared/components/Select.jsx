import { useId } from "react";
import styles from "./Field.module.css";

/** options: { MÃ: "Nhãn" }. emptyLabel là lựa chọn rỗng đầu tiên. */
export function Select({ label, options, emptyLabel, error, ...props }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        className={styles.control}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      >
        {emptyLabel && <option value="">{emptyLabel}</option>}
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
