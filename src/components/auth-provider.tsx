"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "@/src/lib/api";
import type { AuthResponse, User } from "@/src/types";

const STORAGE_KEY = "voxnote.auth";

interface StoredAuth {
  token: string;
  user: User;
  expiresAt: number;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  ready: boolean;
  isAuthenticated: boolean;
  register: (payload: {
    username: string;
    email: string;
    password: string;
  }) => Promise<User>;
  login: (payload: { email: string; password: string }) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function persistAuth(response: AuthResponse): StoredAuth {
  const stored: StoredAuth = {
    token: response.accessToken,
    user: response.user,
    expiresAt: Date.now() + response.expiresIn * 1000,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  return stored;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<StoredAuth | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const stored = JSON.parse(raw) as StoredAuth;
          if (stored.token && stored.user && stored.expiresAt > Date.now()) {
            setAuth(stored);
          } else {
            window.localStorage.removeItem(STORAGE_KEY);
          }
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      } finally {
        setReady(true);
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  const register = useCallback(
    async (payload: { username: string; email: string; password: string }) => {
      const response = await api.register(payload);
      const stored = persistAuth(response);
      setAuth(stored);
      return stored.user;
    },
    [],
  );

  const login = useCallback(
    async (payload: { email: string; password: string }) => {
      const response = await api.login(payload);
      const stored = persistAuth(response);
      setAuth(stored);
      return stored.user;
    },
    [],
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: auth?.user ?? null,
      token: auth?.token ?? null,
      ready,
      isAuthenticated: Boolean(auth?.token),
      register,
      login,
      logout,
    }),
    [auth, ready, register, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
