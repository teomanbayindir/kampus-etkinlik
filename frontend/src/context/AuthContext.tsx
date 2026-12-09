import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import axios from "axios";
import type { User } from "../types/user";
import * as authService from "../api/auth-service";
import { TOKEN_KEY } from "../api/client";

interface AuthContextValue {
  user: User | null; // giriş yapan kullanıcı ya da null
  loading: boolean; // açılışta token kontrol ediliyor mu?
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Token varsa /auth/me cevabı gelene kadar karar verme
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  // Sayfa yenilenince state sıfırlanır ama token localStorage'da durur: kimin olduğunu sor
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return; // token yoksa yapacak bir şey yok
    authService.getCurrentUser()
      .then(setUser)
      .catch((err) => {
        // 401: token'ın süresi dolmuş ya da geçersiz → sil
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const { token, user } = await authService.login(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    setUser(user);
    return user;
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useAuth() {
  const value = useContext(AuthContext);
  if (value === null) throw new Error("AuthProvider yok");
  return value;
}
