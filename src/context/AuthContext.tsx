import { useEffect, useRef, useState } from "react";

import type { ReactNode } from "react";

import type { User, AuthResponse } from "../types/auth";

import { AuthContext } from "./auth-context";

import type { AuthContextValue } from "./auth-context";

import * as authService from "../services/authService";

import { TOKEN_KEY } from "../services/api";

export function AuthProvider({ children }: { children: ReactNode }) {
  // Thông tin người dùng hiện tại
  const [user, setUser] = useState<User | null>(null);

  // Chỉ kiểm tra phiên nếu có token
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  // Quản lý request khôi phục phiên
  const restoreRef = useRef<AbortController | null>(null);

  // 1. Khôi phục phiên khi tải lại trang
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) return;

    const controller = new AbortController();

    restoreRef.current = controller;

    authService
      .getMe(controller.signal)

      .then((account) => {
        if (controller.signal.aborted) return;

        setUser(account);
      })

      .catch(() => {
        if (controller.signal.aborted) return;

        // Phiên đăng nhập không thể khôi phục
        localStorage.removeItem(TOKEN_KEY);

        setUser(null);
      })

      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();

      if (restoreRef.current === controller) {
        restoreRef.current = null;
      }
    };
  }, []);

  // 2. Lưu phiên đăng nhập
  function saveSession({ token, user: account }: AuthResponse): User {
    // Hủy request khôi phục phiên cũ
    restoreRef.current?.abort();

    localStorage.setItem(TOKEN_KEY, token);

    setUser(account);
    setLoading(false);

    return account;
  }

  // 3. Đăng nhập
  async function login(email: string, password: string): Promise<User> {
    const response = await authService.login(email, password);

    return saveSession(response);
  }

  // 4. Đăng ký
  async function register(
    fullName: string,
    email: string,
    password: string,
  ): Promise<User> {
    const response = await authService.register(fullName, email, password);

    return saveSession(response);
  }

  // 5. Đăng xuất
  function logout() {
    restoreRef.current?.abort();

    localStorage.removeItem(TOKEN_KEY);

    setUser(null);
    setLoading(false);
  }

  // Giá trị chia sẻ cho toàn bộ ứng dụng
  const value: AuthContextValue = {
    user,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
