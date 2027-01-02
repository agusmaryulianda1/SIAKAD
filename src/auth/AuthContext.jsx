import { useMemo, useState } from "react";
import { AuthContext } from "./useAuth";
import { clearDemoSession, findDemoAccount, findDemoAccountByCredentials, readDemoSession, toSession, writeDemoSession } from "./demoAccounts";

function getInitialSession() {
  const session = readDemoSession();
  const account = findDemoAccount(session);
  if (!account) {
    clearDemoSession();
    return null;
  }
  return toSession(account);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(getInitialSession);
  const [initialized] = useState(true);

  const value = useMemo(() => ({
    currentUser,
    initialized,
    login(identifier, password) {
      const account = findDemoAccountByCredentials(identifier.trim(), password);
      if (!account) return { ok: false, message: "NIP atau password salah." };
      if (account.profile?.status !== "Aktif") return { ok: false, message: "Akun tidak aktif. Hubungi Administrator." };
      const session = toSession(account);
      try {
        writeDemoSession(session);
      } catch {
        return { ok: false, message: "Sesi tidak dapat disimpan. Periksa pengaturan browser." };
      }
      setCurrentUser(session);
      return { ok: true, role: account.role };
    },
    logout() {
      clearDemoSession();
      setCurrentUser(null);
    },
  }), [currentUser, initialized]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
