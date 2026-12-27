import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

/** { account, activeRole, isRestoring, login, logout, switchRole } */
export function useAuth() {
  return useContext(AuthContext);
}
