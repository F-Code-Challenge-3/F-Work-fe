import { Input } from "../../../shared/components/Input";
import { EMPLOYMENT_TYPES } from "../../../shared/constants/labels";
import styles from "../pages/CreateJobPage.module.css";

const WORK_MODE_LABELS = {
  ONSITE: "Tại văn phòng",
  HYBRID: "Kết hợp (Hybrid)",
  REMOTE: "Làm việc từ xa",
  FLEXIBLE: "Linh hoạt",
};

function ChoiceGroup({ label, name, options, value, onChange, error }) {
  return (
    <fieldset className={styles.choiceGroup} aria-invalid={Boolean(error)}>
      <legend>{label} *</legend>
      <div className={styles.choices}>
        {Object.keys(options).map((option) => (
          <label className={`${styles.choice} ${value === option ? styles.choiceSelected : ""}`} key={option}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(name, option)}
            />
            <span>{options[option]}</span>
          </label>
        ))}
      </div>
      {error && <p className={styles.fieldError}>{error}</p>}
    </fieldset>
  );
}

export function JobWorkDetails({ form, errors, onChange }) {
  const isLocationRequired = ["ONSITE", "HYBRID"].includes(form.workMode);

  return (
    <div className={styles.workDetails} aria-label="Hình thức làm việc">
      <ChoiceGroup
        label="Loại hình"
        name="employmentType"
        options={EMPLOYMENT_TYPES}
        value={form.employmentType}
        onChange={onChange}
        error={errors.employmentType}
      />
      <ChoiceGroup
        label="Hình thức làm việc"
        name="workMode"
        options={WORK_MODE_LABELS}
        value={form.workMode}
        onChange={onChange}
        error={errors.workMode}
      />
      <div className={styles.locationDeadline}>
        <div>
          <Input
            label={`Địa điểm làm việc${isLocationRequired ? " *" : ""}`}
            name="location"
            value={form.location}
            maxLength={200}
            placeholder="Ví dụ: Tầng 12, 36 Hoàng Cầu, Hà Nội"
            onChange={(event) => onChange("location", event.target.value)}
            error={errors.location}
            required={isLocationRequired}
          />
          <p className={styles.hint}>
            Bắt buộc khi làm tại văn phòng hoặc kết hợp; không bắt buộc khi làm từ xa.
          </p>
        </div>
        <div>
          <Input
            label="Hạn nộp hồ sơ *"
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={(event) => onChange("deadline", event.target.value)}
            error={errors.deadline}
            required
          />
          <p className={styles.hint}>Hệ thống tự động lúc 23:59:59 giờ Việt Nam.</p>
        </div>
      </div>
    </div>
  );
}
