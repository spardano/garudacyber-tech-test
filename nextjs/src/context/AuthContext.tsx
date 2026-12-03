"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";
import { authApi } from "@/api/post";
import type { User } from "@/types";

/**
 * Interface ini mendefinisika data dan aksi apa saja yang bisa dipakai oleh halaman manapun
 */
interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Penyediaan state autentikasi, manage local Storage,
 * serta aksi login, register dan logout
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  //pemulihan sesi localStorage saat halaman pertama kali dimuat
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const storedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser) as User);
        } catch {
          clearSession();
        }
      }
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [clearSession]);

  // menangkap error 401 dari apiFetch untuk di redirect ke logi
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
      router.push("/login");
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [clearSession, router]);

  const persistSession = (nextToken: string, nextUser: User) => {
    localStorage.setItem("token", nextToken);
    localStorage.setItem("user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    persistSession(res.token, res.user);
    router.push("/posts");
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string,
  ) => {
    const res = await authApi.register({
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    });
    persistSession(res.token, res.user);
    router.push("/posts");
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
      router.push("/login");
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
