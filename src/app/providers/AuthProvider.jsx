import { useCallback, useEffect, useMemo, useState } from "react";
import * as authApi from "../../features/auth/services";
import { setAccessToken, setUnauthorizedHandler } from "../../lib/apiClient";
import { ROLES } from "../../shared/constants/roles";
import { AuthContext } from "../../shared/hooks/useAuth";

const ACTIVE_ROLE_KEY = "fwork.activeRole";

function pickRole(account) {
  const lastRole = localStorage.getItem(ACTIVE_ROLE_KEY);
  if (account.roles.includes(lastRole)) return lastRole;
  return account.roles.includes(ROLES.ADMIN) ? ROLES.ADMIN : account.roles[0];
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [activeRole, setActiveRole] = useState(null);
  const [isRestoring, setIsRestoring] = useState(true);

  const startSession = useCallback((session) => {
    const role = pickRole(session.account);
    setAccessToken(session.accessToken);
    setAccount(session.account);
    setActiveRole(role);
    return role;
  }, []);

  // Tải lại trang thì lấy lại phiên từ BE.
  useEffect(() => {
    let isCurrent = true;
    setUnauthorizedHandler(() => {
      setAccessToken(null);
      setAccount(null);
      setActiveRole(null);
    });

    authApi
      .refreshSession()
      .then((session) => isCurrent && startSession(session))
      .catch(() => {}) // Chưa đăng nhập là trường hợp bình thường.
      .finally(() => isCurrent && setIsRestoring(false));

    return () => {
      isCurrent = false;
    };
  }, [startSession]);

  const login = useCallback(
    async (credentials) => startSession(await authApi.login(credentials)),
    [startSession],
  );

  const logout = useCallback(async () => {
    await authApi.logout();
    // Tải lại cả trang để không còn dữ liệu của người dùng cũ trong bộ nhớ.
    window.location.assign("/");
  }, []);

  const switchRole = useCallback((role) => {
    localStorage.setItem(ACTIVE_ROLE_KEY, role);
    setActiveRole(role);
  }, []);

  const value = useMemo(
    () => ({ account, activeRole, isRestoring, login, logout, switchRole }),
    [account, activeRole, isRestoring, login, logout, switchRole],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
