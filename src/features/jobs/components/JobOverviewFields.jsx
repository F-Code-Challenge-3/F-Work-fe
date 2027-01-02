import { useState } from "react";
import { Button } from "../../../shared/components/Button";
import { Input } from "../../../shared/components/Input";
import { JobWorkDetails } from "./JobWorkDetails";
import styles from "../pages/CreateJobPage.module.css";

export function JobOverviewFields({ form, errors, onChange }) {
  const [skillInput, setSkillInput] = useState("");
  const [skillError, setSkillError] = useState("");

  function addSkill(event) {
    event.preventDefault();
    const skill = skillInput.trim();
    if (!skill) {
      setSkillError("Nhập tên kỹ năng");
      return;
    }
    if (skill.length > 50) {
      setSkillError("Mỗi kỹ năng tối đa 50 ký tự");
      return;
    }
    if (form.skills.length >= 20) {
      setSkillError("Tối đa 20 kỹ năng");
      return;
    }
    if (form.skills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      setSkillError("Kỹ năng này đã có trong danh sách");
      return;
    }

    onChange("skills", [...form.skills, skill]);
    setSkillInput("");
    setSkillError("");
  }

  function removeSkill(skillToRemove) {
    onChange("skills", form.skills.filter((skill) => skill !== skillToRemove));
  }

  return (
    <section className={styles.card} aria-labelledby="job-overview-heading">
      <header className={styles.cardHeader}>
        <span className={styles.cardIcon} aria-hidden="true">01</span>
        <div>
          <h2 id="job-overview-heading">Thông tin cơ bản</h2>
          <p>Điền thông tin vị trí để ứng viên nắm rõ công việc và yêu cầu</p>
        </div>
      </header>

      <div className={styles.fieldWithCount}>
        <Input
          label="Tiêu đề tin tuyển dụng *"
          name="title"
          value={form.title}
          maxLength={150}
          placeholder="Ví dụ: Backend Developer (.NET)"
          onChange={(event) => onChange("title", event.target.value)}
          error={errors.title}
          required
        />
        <span className={styles.counter}>{form.title.length}/150</span>
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor="job-description">Mô tả công việc *</label>
          <span className={styles.counter}>{form.description.length}/5000</span>
        </div>
        <textarea
          id="job-description"
          className={styles.textarea}
          value={form.description}
          maxLength={5000}
          placeholder="Mô tả chi tiết trách nhiệm công việc, công nghệ sử dụng, quyền lợi và môi trường làm việc..."
          onChange={(event) => onChange("description", event.target.value)}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "job-description-error" : undefined}
          rows={7}
          required
        />
        {errors.description && (
          <p id="job-description-error" className={styles.fieldError}>
            {errors.description}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <Input
          label="Kỹ năng yêu cầu *"
          name="skillInput"
          value={skillInput}
          maxLength={50}
          placeholder="Nhập kỹ năng và nhấn Enter..."
          onChange={(event) => {
            setSkillInput(event.target.value);
            setSkillError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") addSkill(event);
          }}
          error={skillError || errors.skills}
        />
        {form.skills.length > 0 && (
          <ul className={styles.chipList} aria-label="Kỹ năng đã thêm">
            {form.skills.map((skill) => (
              <li className={styles.chip} key={skill}>
                <span>{skill}</span>
                <button type="button" onClick={() => removeSkill(skill)} aria-label={`Xóa kỹ năng ${skill}`}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        {skillInput && (
          <Button type="button" variant="secondary" onClick={addSkill}>
            Thêm kỹ năng
          </Button>
        )}
      </div>

      <div className={styles.fieldWithCount}>
        <Input
          label="Thời gian làm việc *"
          name="workSchedule"
          value={form.workSchedule}
          maxLength={200}
          placeholder="Ví dụ: Thứ 2 - Thứ 6, 08:30 - 17:30"
          onChange={(event) => onChange("workSchedule", event.target.value)}
          error={errors.workSchedule}
          required
        />
        <span className={styles.counter}>{form.workSchedule.length}/200</span>
      </div>
      <JobWorkDetails form={form} errors={errors} onChange={onChange} />
    </section>
  );
}
