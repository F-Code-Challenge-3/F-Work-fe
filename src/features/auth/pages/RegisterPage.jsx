import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { Input } from "../../../shared/components/Input";
import { PageMessage } from "../../../shared/components/PageMessage";
import { HOME_BY_ROLE } from "../../../shared/constants/roles";
import { useAuth } from "../../../shared/hooks/useAuth";
import { AuthShell } from "../components/AuthShell";
import shellStyles from "../components/AuthShell.module.css";
import { PasswordInput } from "../components/PasswordInput";
import { register } from "../services";
import styles from "./RegisterPage.module.css";

const KNOWN_FIELDS = new Set(["fullName", "email", "password", "confirmPassword"]);

// Viết điều kiện theo errorCode của BE, không theo message.
const ERROR_MESSAGES = {
  EMAIL_ALREADY_USED: "Email này đã được sử dụng.",
  VALIDATION_FAILED: "Thông tin chưa hợp lệ. Kiểm tra lại các ô được đánh dấu.",
  NETWORK_ERROR: "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.",
};

function validate({ fullName, email, password, confirmPassword }) {
  const errors = {};
  const trimmedName = fullName.trim();
  const trimmedEmail = email.trim();

  if (!trimmedName) errors.fullName = "Nhập họ và tên của bạn";
  else if (trimmedName.length > 100) errors.fullName = "Họ và tên tối đa 100 ký tự";

  if (!trimmedEmail) errors.email = "Nhập email của bạn";
  else if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) errors.email = "Email cần có dạng ten@example.com";
  else if (trimmedEmail.length > 254) errors.email = "Email tối đa 254 ký tự";

  if (!password) errors.password = "Nhập mật khẩu";
  else if (password.length < 8) errors.password = "Mật khẩu cần ít nhất 8 ký tự";
  else if (password.length > 100) errors.password = "Mật khẩu tối đa 100 ký tự";

  if (!confirmPassword) errors.confirmPassword = "Nhập lại mật khẩu để xác nhận";
  else if (confirmPassword !== password) errors.confirmPassword = "Mật khẩu xác nhận chưa khớp";

  return errors;
}

function mapServerErrors(errors = []) {
  const mapped = {};
  for (const item of errors) {
    if (KNOWN_FIELDS.has(item?.field) && item?.message && !mapped[item.field]) {
      mapped[item.field] = item.message;
    }
  }
  return mapped;
}

export function RegisterPage() {
  const { account, activeRole, isRestoring } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setFieldErrors({ ...fieldErrors, [name]: undefined });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const errors = validate(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/login", {
        replace: true,
        state: { successMessage: "Đăng ký thành công. Vui lòng đăng nhập để tiếp tục." },
      });
    } catch (error) {
      if (error.errorCode === "EMAIL_ALREADY_USED") {
        setFieldErrors({
          email: (
            <>
              {ERROR_MESSAGES.EMAIL_ALREADY_USED} Bạn đã có tài khoản?{" "}
              <Link className={styles.inlineLink} to="/login">
                Đăng nhập
              </Link>
            </>
          ),
        });
      } else {
        const serverErrors = mapServerErrors(error.errors);
        if (Object.keys(serverErrors).length > 0) {
          setFieldErrors(serverErrors);
        } else {
          setFormError(ERROR_MESSAGES[error.errorCode] ?? "Chưa đăng ký được. Vui lòng thử lại.");
        }
      }
      setIsSubmitting(false);
    }
  }

  if (isRestoring) return <PageMessage title="Đang tải..." />;
  if (account) return <Navigate to={HOME_BY_ROLE[activeRole]} replace />;

  return (
    <AuthShell
      asideTitle="Tạo thẻ của bạn để bắt đầu ứng tuyển"
      title="Đăng ký tài khoản"
      subtitle="Điền thông tin cơ bản để kích hoạt thẻ ứng viên của bạn."
      footer={
        <>
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className={styles.error} role="alert">
            {formError}
          </p>
        )}
        <Input
          label="Họ và tên"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Nguyễn Văn A"
          value={form.fullName}
          onChange={handleChange}
          error={fieldErrors.fullName}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="tenban@example.com"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
        />
        <PasswordInput
          label="Mật khẩu"
          name="password"
          autoComplete="new-password"
          placeholder="Nhập mật khẩu"
          hint="Từ 8 đến 100 ký tự"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
        />
        <PasswordInput
          label="Xác nhận mật khẩu"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu"
          value={form.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
        />
        <button type="submit" className={shellStyles.submitButton} disabled={isSubmitting}>
          {isSubmitting ? "Đang xử lý..." : "Tạo tài khoản"}
        </button>
      </form>
    </AuthShell>
  );
}
