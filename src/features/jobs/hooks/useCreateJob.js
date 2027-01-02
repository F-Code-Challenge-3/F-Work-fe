import { useEffect, useState } from "react";
import { createJob, getRecruiterCompany, submitJob, updateJob } from "../services";
import { createEmptyJobForm, toJobPayload, validateJobForm } from "../jobForm";

const ERROR_MESSAGES = {
  NETWORK_ERROR: "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.",
  INVALID_STATUS: "Trạng thái tin đã thay đổi. Hãy tải lại danh sách tin trước khi tiếp tục.",
  JOB_NOT_FOUND: "Không tìm thấy bản nháp. Hãy tải lại trang và thử lại.",
};

function mapServerErrors(errors = []) {
  const mapped = {};
  for (const item of errors) {
    if (typeof item?.field === "string" && item.message && !mapped[item.field]) {
      mapped[item.field] = item.message;
    }
  }
  return mapped;
}

export function useCreateJob() {
  const [form, setForm] = useState(createEmptyJobForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [savedJobId, setSavedJobId] = useState(null);
  const [companyState, setCompanyState] = useState({ company: null, isLoading: true, error: null });
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const isCompanyVerified = companyState.company?.status === "APPROVED";

  useEffect(() => {
    let isCurrent = true;
    getRecruiterCompany()
      .then((company) => isCurrent && setCompanyState({ company, isLoading: false, error: null }))
      .catch((error) => isCurrent && setCompanyState({ company: null, isLoading: false, error }));
    return () => {
      isCurrent = false;
    };
  }, []);

  function handleFieldChange(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormMessage("");
    setFormError("");
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field];
      if (field === "requirements") {
        Object.keys(next).filter((key) => key.startsWith("requirements[")).forEach((key) => delete next[key]);
      }
      if (field === "skills") {
        Object.keys(next).filter((key) => key.startsWith("skills[")).forEach((key) => delete next[key]);
      }
      if (["salaryMin", "salaryMax", "isSalaryNegotiable"].includes(field)) {
        delete next.salaryMin;
        delete next.salaryMax;
      }
      return next;
    });
  }

  function showError(error) {
    const mappedErrors = mapServerErrors(error?.errors);
    setFieldErrors(mappedErrors);
    if (error?.errorCode === "COMPANY_NOT_VERIFIED") {
      setCompanyState((current) => ({
        ...current,
        company: current.company ? { ...current.company, status: "PENDING" } : null,
        isLoading: false,
        error: null,
      }));
      setFormError("");
    } else if (error?.errorCode === "VALIDATION_FAILED" && Object.keys(mappedErrors).length > 0) {
      setFormError("Thông tin chưa hợp lệ. Hãy kiểm tra các ô được đánh dấu.");
    } else {
      setFormError(ERROR_MESSAGES[error?.errorCode] ?? "Chưa thực hiện được thao tác. Vui lòng thử lại.");
    }
  }

  async function persistDraft() {
    const payload = toJobPayload(form);
    const job = savedJobId ? await updateJob(savedJobId, payload) : await createJob(payload);
    setSavedJobId(job.jobId);
    return job;
  }

  async function handleSaveDraft() {
    const errors = validateJobForm(form, "draft");
    setFieldErrors(errors);
    setFormError("");
    setFormMessage("");
    if (Object.keys(errors).length > 0) return;

    setIsSaving(true);
    try {
      await persistDraft();
      setFormMessage("Đã lưu bản nháp. Bạn có thể tiếp tục chỉnh sửa trước khi gửi duyệt.");
    } catch (error) {
      showError(error);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSendForReview() {
    setFormMessage("");
    if (!isCompanyVerified) return;

    const errors = validateJobForm(form, "submit");
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError("Kiểm tra các ô được đánh dấu trước khi gửi duyệt.");
      return;
    }

    setFormError("");
    setIsSubmitting(true);
    try {
      const draft = await persistDraft();
      await submitJob(draft.jobId);
      setIsSubmitted(true);
    } catch (error) {
      showError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    form,
    fieldErrors,
    formError,
    formMessage,
    companyState,
    isCompanyVerified,
    isBusy: isSaving || isSubmitting,
    isSaving,
    isSubmitting,
    isSubmitted,
    handleFieldChange,
    handleSaveDraft,
    handleSendForReview,
  };
}
