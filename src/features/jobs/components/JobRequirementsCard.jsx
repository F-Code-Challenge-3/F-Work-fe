import { Button } from "../../../shared/components/Button";
import styles from "../pages/CreateJobPage.module.css";

let nextRequirementId = 2;

export function JobRequirementsCard({ form, errors, onChange }) {
  function updateRequirement(id, changes) {
    onChange(
      "requirements",
      form.requirements.map((requirement) =>
        requirement.id === id ? { ...requirement, ...changes } : requirement,
      ),
    );
  }

  function addRequirement() {
    if (form.requirements.length >= 20) return;
    onChange("requirements", [
      ...form.requirements,
      { id: `requirement-${nextRequirementId++}`, content: "", isRequired: true },
    ]);
  }

  function removeRequirement(id) {
    onChange("requirements", form.requirements.filter((requirement) => requirement.id !== id));
  }

  return (
    <section className={styles.card} aria-labelledby="job-requirements-heading">
      <header className={styles.cardHeader}>
        <span className={styles.cardIcon} aria-hidden="true">AI</span>
        <div>
          <h2 id="job-requirements-heading">Danh sách yêu cầu để AI đối chiếu</h2>
          <p>AI sẽ đối chiếu CV ứng viên dựa trên từng dòng yêu cầu này.</p>
        </div>
      </header>

      {errors.requirements && <p className={styles.fieldError}>{errors.requirements}</p>}
      <ul className={styles.requirementList}>
        {form.requirements.map((requirement, index) => {
          const error = errors[`requirements[${index}].content`];
          return (
            <li className={styles.requirement} key={requirement.id}>
              <span className={styles.requirementNumber} aria-hidden="true">{index + 1}</span>
              <div className={styles.requirementField}>
                <label className={styles.visuallyHidden} htmlFor={requirement.id}>
                  Yêu cầu {index + 1}
                </label>
                <input
                  id={requirement.id}
                  className={styles.requirementControl}
                  name={`requirements[${index}].content`}
                  value={requirement.content}
                  maxLength={300}
                  placeholder="Ví dụ: Đã làm ít nhất 1 dự án với React"
                  onChange={(event) => updateRequirement(requirement.id, { content: event.target.value })}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${requirement.id}-error` : undefined}
                />
                {error && <p id={`${requirement.id}-error`} className={styles.fieldError}>{error}</p>}
              </div>
              <label className={`${styles.requirementType} ${requirement.isRequired ? styles.required : styles.preferred}`}>
                <span className={styles.visuallyHidden}>Mức độ yêu cầu {index + 1}</span>
                <select
                  aria-label={`Mức độ yêu cầu ${index + 1}`}
                  value={requirement.isRequired ? "required" : "preferred"}
                  onChange={(event) =>
                    updateRequirement(requirement.id, { isRequired: event.target.value === "required" })
                  }
                >
                  <option value="required">Bắt buộc</option>
                  <option value="preferred">Ưu tiên</option>
                </select>
              </label>
              <button
                className={styles.removeRequirement}
                type="button"
                onClick={() => removeRequirement(requirement.id)}
                aria-label={`Xóa yêu cầu ${index + 1}`}
              >
                ×
              </button>
            </li>
          );
        })}
      </ul>
      <div className={styles.requirementFooter}>
        <Button
          type="button"
          variant="secondary"
          onClick={addRequirement}
          disabled={form.requirements.length >= 20}
        >
          + Thêm dòng yêu cầu
        </Button>
        <span className={styles.hint}>Tối đa 300 ký tự mỗi dòng</span>
      </div>
    </section>
  );
}
