import { createContext, useContext, useCallback, useState, useEffect, type ReactNode } from "react";

export type UserRole = "personal" | "fleet";

const STORAGE_KEY = "evflow-role";

interface UserState {
  role: UserRole;
}

interface UserContextValue extends UserState {
  setRole: (role: UserRole) => void;
  isPersonal: boolean;
  isFleet: boolean;
}

const UserContext = createContext<UserContextValue | null>(null);

function getStoredRole(): UserRole {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (s === "personal" || s === "fleet") return s;
  } catch {}
  return "personal";
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole>(getStoredRole);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, role);
  }, [role]);

  const setRole = useCallback((r: UserRole) => {
    setRoleState(r);
  }, []);

  const value: UserContextValue = {
    role,
    setRole,
    isPersonal: role === "personal",
    isFleet: role === "fleet",
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
