import { useEffect, useRef, useState } from "react";

import type { ReactNode } from "react";

import type { User, AuthResponse } from "../types/auth";

import { AuthContext } from "./auth-context";

import type { AuthContextValue } from "./auth-context";

import * as authService from "../services/authService";

import { api, TOKEN_KEY, getErrorMessage } from "../services/api";

export function AuthProvider({ children }: { children: ReactNode }) {
  // Thông tin người dùng hiện tại
  const [user, setUser] = useState<User | null>(null);

  // Chỉ kiểm tra phiên nếu có token
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  const [restoreError, setRestoreError] = useState("");

  // Quản lý request khôi phục phiên
  const restoreRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === TOKEN_KEY && event.newValue !== event.oldValue)
        location.reload();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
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

      .catch((err: unknown) => {
        if (
          controller.signal.aborted ||
          localStorage.getItem(TOKEN_KEY) !== token
        ) {
          return;
        }

        setUser(null);
        setRestoreError(getErrorMessage(err));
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
  async function login(
    email: string,
    password: string,
    management = false,
  ): Promise<User> {
    const response = await authService.login(email, password, management);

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

    const token = localStorage.getItem(TOKEN_KEY);
    if (token)
      void fetch(
        String(api.defaults.baseURL).replace(/\/$/, "") + "/auth/logout",
        {
          method: "POST",
          headers: { Authorization: "Bearer " + token },
          keepalive: true,
        },
      ).catch(() => {});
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

  if (restoreError) {
    return (
      <section className="container auth-page">
        <div className="auth-form">
          <div className="auth-heading">
            <h1>Không thể xác minh phiên đăng nhập</h1>
          </div>

          <p className="auth-error" role="alert">
            {restoreError}
          </p>

          <button
            className="btn auth-submit"
            type="button"
            onClick={() => window.location.reload()}
          >
            Thử lại
          </button>

          <button
            className="btn auth-submit"
            type="button"
            onClick={() => {
              logout();
              window.location.replace(
                location.pathname.startsWith("/admin")
                  ? "/admin/login"
                  : "/login",
              );
            }}
          >
            Đăng xuất
          </button>
        </div>
      </section>
    );
  }

  return <AuthContext value={value}>{children}</AuthContext>;
}
