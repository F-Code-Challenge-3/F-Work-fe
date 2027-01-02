import { Input } from "../../../shared/components/Input";
import styles from "../pages/CreateJobPage.module.css";

export function JobSalaryCard({ form, errors, onChange }) {
  return (
    <section className={styles.card} aria-labelledby="job-salary-heading">
      <header className={styles.cardHeader}>
        <span className={styles.cardIcon} aria-hidden="true">VND</span>
        <div>
          <h2 id="job-salary-heading">Mức lương</h2>
          <p>Công khai khoảng lương minh bạch giúp thu hút ứng viên phù hợp hơn</p>
        </div>
      </header>

      <fieldset className={styles.salaryOptions}>
        <legend className={styles.visuallyHidden}>Chọn cách hiển thị mức lương</legend>
        <label>
          <input
            type="radio"
            name="salaryMode"
            checked={!form.isSalaryNegotiable}
            onChange={() => onChange("isSalaryNegotiable", false)}
          />
          <span>Khoảng lương theo tháng (VND)</span>
        </label>
        <label>
          <input
            type="radio"
            name="salaryMode"
            checked={form.isSalaryNegotiable}
            onChange={() => onChange("isSalaryNegotiable", true)}
          />
          <span>Thỏa thuận</span>
        </label>
      </fieldset>

      <div className={styles.salaryFields}>
        <Input
          label="Lương tối thiểu"
          name="salaryMin"
          type="number"
          min="1"
          step="1"
          value={form.salaryMin}
          disabled={form.isSalaryNegotiable}
          placeholder="Ví dụ: 18.000.000"
          onChange={(event) => onChange("salaryMin", event.target.value)}
          error={errors.salaryMin}
        />
        <Input
          label="Lương tối đa"
          name="salaryMax"
          type="number"
          min="1"
          step="1"
          value={form.salaryMax}
          disabled={form.isSalaryNegotiable}
          placeholder="Ví dụ: 30.000.000"
          onChange={(event) => onChange("salaryMax", event.target.value)}
          error={errors.salaryMax}
        />
      </div>
      <p className={styles.hint}>Nhập khoảng lương hợp lý hoặc chọn Thỏa thuận.</p>
    </section>
  );
}
