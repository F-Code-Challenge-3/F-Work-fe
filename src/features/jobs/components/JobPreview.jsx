import { Button } from "../../../shared/components/Button";
import { EMPLOYMENT_TYPES, WORK_MODES } from "../../../shared/constants/labels";
import { formatSalary } from "../../../shared/utils/format";
import styles from "../pages/CreateJobPage.module.css";

const WORK_MODE_LABELS = {
  ONSITE: "Tại văn phòng",
  HYBRID: "Kết hợp (Hybrid)",
  REMOTE: "Làm việc từ xa",
  FLEXIBLE: "Linh hoạt",
};

export function JobPreview({
  form,
  companyName,
  isCompanyVerified,
  isCompanyLoading,
  isBusy,
  isSaving,
  isSubmitting,
  onSaveDraft,
  onSubmit,
  onCancel,
}) {
  const salary = form.isSalaryNegotiable
    ? "Thỏa thuận"
    : form.salaryMin && form.salaryMax
      ? formatSalary(Number(form.salaryMin), Number(form.salaryMax))
      : "Chưa nhập mức lương";

  return (
    <aside className={styles.sidebar}>
      <section className={styles.preview} aria-labelledby="job-preview-heading">
        <header className={styles.previewHeader}>
          <h2 id="job-preview-heading">Xem trước tin</h2>
          <span className={styles.draftBadge}>Bản nháp</span>
        </header>
        <div className={styles.previewBody}>
          <h3>{form.title.trim() || "Tiêu đề tin tuyển dụng"}</h3>
          <p className={styles.companyName}>{companyName || "Tên doanh nghiệp của bạn"}</p>
          <p className={styles.previewMeta}>
            {EMPLOYMENT_TYPES[form.employmentType] || "Loại hình"} ·{" "}
            {WORK_MODE_LABELS[form.workMode] || WORK_MODES[form.workMode] || "Hình thức làm việc"}
            {form.location && ` · ${form.location}`}
          </p>
          <div className={styles.previewSalary}>
            <span>Mức lương</span>
            <strong>{salary}</strong>
          </div>
          <section className={styles.previewSection}>
            <h4>Kỹ năng</h4>
            {form.skills.length > 0 ? (
              <ul className={styles.previewTags}>
                {form.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            ) : (
              <p>Chưa thêm kỹ năng</p>
            )}
          </section>
          <section className={styles.previewSection}>
            <h4>Hạn nộp hồ sơ</h4>
            <p>{form.deadline || "Chưa chọn"}</p>
          </section>
        </div>
      </section>

      <section className={styles.actionCard} aria-label="Thao tác tin tuyển dụng">
        <Button
          type="button"
          isLoading={isSubmitting}
          disabled={isBusy || isCompanyLoading || !isCompanyVerified}
          onClick={onSubmit}
        >
          Gửi duyệt
        </Button>
        <p>{isCompanyVerified ? "Tin sẽ chờ duyệt, chưa hiển thị công khai." : "Chỉ gửi duyệt sau khi doanh nghiệp được xác minh."}</p>
        <Button type="button" variant="secondary" isLoading={isSaving} disabled={isBusy} onClick={onSaveDraft}>
          Lưu nháp
        </Button>
        <p>Chỉ bắt buộc nhập tiêu đề.</p>
        <Button type="button" variant="secondary" disabled={isBusy} onClick={onCancel}>
          Hủy
        </Button>
      </section>
    </aside>
  );
}
