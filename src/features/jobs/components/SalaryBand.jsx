import { formatSalary } from "../../../shared/utils/format";
import styles from "./SalaryBand.module.css";

/** Thanh lương: đoạn màu là khoảng lương trên thang từ 0 tới scaleMax. */
export function SalaryBand({ min, max, scaleMax }) {
  const hasSalary = min != null && max != null;
  return (
    <div className={styles.salary}>
      <p className={styles.amount}>{formatSalary(min, max)}</p>
      {hasSalary && (
        <div className={styles.scale} aria-hidden="true">
          <div className={styles.track}>
            <div
              className={styles.band}
              style={{
                left: `${(min / scaleMax) * 100}%`,
                width: `${((max - min) / scaleMax) * 100}%`,
              }}
            />
          </div>
          <div className={styles.ends}>
            <span>0</span>
            <span>{formatSalary(scaleMax, scaleMax)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
