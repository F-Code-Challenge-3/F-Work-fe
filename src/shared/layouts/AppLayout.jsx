import { Link, NavLink, Outlet, ScrollRestoration, useNavigate } from "react-router";
import { Button } from "../components/Button";
import { HOME_BY_ROLE, ROLE_LABELS, ROLES } from "../constants/roles";
import { useAuth } from "../hooks/useAuth";
import styles from "./AppLayout.module.css";

const GUEST_NAV = [{ to: "/jobs", label: "Việc làm" }];
const NAV_BY_ROLE = {
  CANDIDATE: [
    { to: "/jobs", label: "Việc làm" },
    { to: "/applications", label: "Hồ sơ ứng tuyển" },
    { to: "/cvs", label: "CV của tôi" },
    { to: "/profile", label: "Hồ sơ cá nhân" },
  ],
  RECRUITER: [
    { to: "/recruiter/jobs", label: "Tin tuyển dụng" },
    { to: "/recruiter/company", label: "Doanh nghiệp" },
  ],
  ADMIN: [
    { to: "/admin/verifications", label: "Duyệt xác minh" },
    { to: "/admin/jobs", label: "Kiểm duyệt tin" },
  ],
};

/** Khung chung cho cả ba vai trò, menu đổi theo vai trò đang dùng. */
export function AppLayout() {
  const { account, activeRole } = useAuth();
  const nav = account ? NAV_BY_ROLE[activeRole] : GUEST_NAV;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Link to={account ? HOME_BY_ROLE[activeRole] : "/jobs"} className={styles.brand}>
            <img src="/favicon.svg" alt="" width="32" height="32" />
            F-Work
          </Link>
          <nav className={styles.nav} aria-label="Menu chính">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <AccountArea />
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  );
}

function AccountArea() {
  const { account, activeRole, isRestoring, logout, switchRole } = useAuth();
  const navigate = useNavigate();

  if (isRestoring) return <div className={styles.account} />;
  if (!account) {
    return (
      <div className={styles.account}>
        <Link to="/login">Đăng nhập</Link>
        <Link to="/register">Đăng ký</Link>
      </div>
    );
  }

  const otherRole = account.roles.find((role) => role !== activeRole);

  function handleSwitch() {
    switchRole(otherRole);
    navigate(HOME_BY_ROLE[otherRole]);
  }

  return (
    <div className={styles.account}>
      <p>
        {account.fullName}
        <span className={styles.role}>{ROLE_LABELS[activeRole]}</span>
      </p>
      {otherRole && (
        <Button variant="secondary" onClick={handleSwitch}>
          Chuyển sang {ROLE_LABELS[otherRole].toLowerCase()}
        </Button>
      )}
      {!otherRole && activeRole === ROLES.CANDIDATE && (
        <Link to="/company/register">Trở thành nhà tuyển dụng</Link>
      )}
      <Button variant="secondary" onClick={logout}>
        Đăng xuất
      </Button>
    </div>
  );
}
