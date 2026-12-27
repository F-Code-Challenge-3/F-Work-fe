import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { PageMessage } from "../shared/components/PageMessage";
import { useAuth } from "../shared/hooks/useAuth";

// Chỉ để người dùng thấy đúng màn hình. BE mới là nơi chặn thật (BR-003).
export function RequireRole({ role }) {
  const { account, activeRole, isRestoring, switchRole } = useAuth();
  const location = useLocation();
  const hasRole = Boolean(account?.roles.includes(role));

  // Mở link của vai trò còn lại thì menu cũng đổi theo.
  useEffect(() => {
    if (hasRole && activeRole !== role) switchRole(role);
  }, [hasRole, activeRole, role, switchRole]);

  if (isRestoring) return <PageMessage title="Đang tải..." />;
  if (!account) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (!hasRole) {
    return (
      <PageMessage title="Không có quyền truy cập">
        Tài khoản của bạn không có vai trò cần thiết để mở trang này.
      </PageMessage>
    );
  }
  return <Outlet />;
}
