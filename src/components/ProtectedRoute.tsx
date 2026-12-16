import type { ReactNode } from "react";

import { Navigate, useLocation } from "react-router";

import { useAuth } from "../hooks/useAuth";

import type { UserRole } from "../types/auth";

type Props = {
  children: ReactNode;

  // Không truyền role:
  // chỉ yêu cầu người dùng đăng nhập
  role?: UserRole;
};

export default function ProtectedRoute({ children, role }: Props) {
  const { user, loading } = useAuth();

  const location = useLocation();

  // 1. Chờ khôi phục phiên đăng nhập
  if (loading) {
    return <p className="container status">Đang kiểm tra đăng nhập...</p>;
  }

  // 2. Người dùng chưa đăng nhập
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search + location.hash,
        }}
      />
    );
  }

  // 3. Kiểm tra quyền truy cập
  if (role && user.role !== role) {
    return (
      <p className="container status error" role="alert">
        Bạn không có quyền truy cập trang này.
      </p>
    );
  }

  // 4. Cho phép hiển thị trang
  return <>{children}</>;
}
