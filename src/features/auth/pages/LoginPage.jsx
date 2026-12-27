import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Button } from "../../../shared/components/Button";
import { Input } from "../../../shared/components/Input";
import { PageMessage } from "../../../shared/components/PageMessage";
import { HOME_BY_ROLE } from "../../../shared/constants/roles";
import { useAuth } from "../../../shared/hooks/useAuth";
import styles from "./LoginPage.module.css";

// Viết điều kiện theo errorCode của BE, không theo message.
const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: "Email hoặc mật khẩu không đúng.",
  LOGIN_LOCKED: "Bạn đã nhập sai 5 lần. Thử lại sau 15 phút.",
  ACCOUNT_LOCKED: "Tài khoản đã bị khóa. Liên hệ quản trị viên để được hỗ trợ.",
  NETWORK_ERROR: "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.",
};

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "Nhập email của bạn";
  else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "Email cần có dạng ten@example.com";
  if (!password) errors.password = "Nhập mật khẩu";
  return errors;
}

/** MÀN HÌNH MẪU cho form: state, kiểm tra dữ liệu, gửi, hiện lỗi. */
export function LoginPage() {
  const { account, activeRole, isRestoring, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Trang bị chặn trước đó, để đăng nhập xong thì quay lại.
  const from = location.state?.from;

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
      const role = await login({ email: form.email.trim(), password: form.password });
      navigate(from ?? HOME_BY_ROLE[role], { replace: true });
    } catch (error) {
      setFormError(ERROR_MESSAGES[error.errorCode] ?? "Chưa đăng nhập được. Vui lòng thử lại.");
      setIsSubmitting(false);
    }
  }

  if (isRestoring) return <PageMessage title="Đang tải..." />;
  if (account) return <Navigate to={from ?? HOME_BY_ROLE[activeRole]} replace />;

  return (
    <div className={styles.page}>
      <h1>Đăng nhập</h1>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className={styles.error} role="alert">
            {formError}
          </p>
        )}
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
        />
        <Input
          label="Mật khẩu"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
        />
        <Button type="submit" isLoading={isSubmitting}>
          Đăng nhập
        </Button>
      </form>
      <p>
        Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
      </p>
    </div>
  );
}
