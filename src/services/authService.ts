import { api } from "./api";

import type { AuthResponse, User } from "../types/auth";

// 1. Đăng nhập
export async function login(
  email: string,
  password: string,
  management = false,
): Promise<AuthResponse> {
  const res = await api.post<AuthResponse>(
    management ? "/auth/admin/login" : "/auth/login",
    {
      email,
      password,
    },
  );

  return res.data;
}

// 2. Đăng ký
export async function register(
  fullName: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const res = await api.post<AuthResponse>("/auth/register", {
    fullName,
    email,
    password,
  });

  return res.data;
}

// 3. Lấy thông tin tài khoản hiện tại
export async function getMe(signal?: AbortSignal): Promise<User> {
  const res = await api.get<User>("/auth/me", {
    signal,
  });

  return res.data;
}

// 4. Đổi mật khẩu
export async function changePassword(
  oldPassword: string,
  newPassword: string,
): Promise<{ message: string }> {
  const res = await api.put<{ message: string }>("/auth/password", {
    oldPassword,
    newPassword,
  });

  return res.data;
}
