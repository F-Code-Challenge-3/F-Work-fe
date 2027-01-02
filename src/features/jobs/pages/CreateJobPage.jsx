import { Link, useNavigate } from "react-router";
import { Button } from "../../../shared/components/Button";
import { CreateJobForm } from "../components/CreateJobForm";
import { JobPreview } from "../components/JobPreview";
import { useCreateJob } from "../hooks/useCreateJob";
import styles from "./CreateJobPage.module.css";

export function CreateJobPage() {
  const navigate = useNavigate();
  const {
    form,
    fieldErrors,
    formError,
    formMessage,
    companyState,
    isCompanyVerified,
    isBusy,
    isSaving,
    isSubmitting,
    isSubmitted,
    handleFieldChange,
    handleSaveDraft,
    handleSendForReview,
  } = useCreateJob();

  if (isSubmitted) {
    return (
      <div className={styles.page}>
        <section className={styles.completion} role="status">
          <h1>Đã gửi tin đi duyệt</h1>
          <p>
            Tin “{form.title.trim()}” đang ở trạng thái <strong>Chờ duyệt</strong> và chưa xuất hiện công khai.
          </p>
          <Button type="button" onClick={() => navigate("/recruiter/jobs")}>
            Về danh sách tin
          </Button>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Điều hướng">
        <Link to="/recruiter/jobs">Quản lý tin tuyển dụng</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">Tạo tin tuyển dụng</span>
      </nav>

      <header className={styles.header}>
        <h1>Tạo tin tuyển dụng</h1>
      </header>

      {companyState.isLoading && (
        <p className={styles.statusBanner} role="status">Đang kiểm tra trạng thái xác minh doanh nghiệp...</p>
      )}
      {!companyState.isLoading && (!isCompanyVerified || companyState.error) && (
        <div className={styles.statusBanner} role={companyState.error ? "alert" : "status"}>
          <p>
            {companyState.error
              ? "Không tải được trạng thái doanh nghiệp. Bạn vẫn có thể lưu nháp nhưng chưa thể gửi duyệt."
              : "Doanh nghiệp chưa được xác minh. Bạn chỉ có thể lưu nháp."}
          </p>
          <Link to="/recruiter/company">Đi tới trang xác minh doanh nghiệp →</Link>
        </div>
      )}
      {formMessage && <p className={styles.successMessage} role="status">{formMessage}</p>}
      {formError && <p className={styles.errorMessage} role="alert">{formError}</p>}

      <div className={styles.layout}>
        <CreateJobForm form={form} errors={fieldErrors} onChange={handleFieldChange} />
        <JobPreview
          form={form}
          companyName={companyState.company?.name}
          isCompanyVerified={isCompanyVerified}
          isCompanyLoading={companyState.isLoading || Boolean(companyState.error)}
          isBusy={isBusy}
          isSaving={isSaving}
          isSubmitting={isSubmitting}
          onSaveDraft={handleSaveDraft}
          onSubmit={handleSendForReview}
          onCancel={() => navigate("/recruiter/jobs")}
        />
      </div>
    </div>
  );
}
