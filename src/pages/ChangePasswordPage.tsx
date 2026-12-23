import { useState } from "react";
import type { FormEvent } from "react";

import { Link, useNavigate } from "react-router";

import { useAuth } from "../hooks/useAuth";
import { changePassword } from "../services/authService";
import { getErrorMessage } from "../services/api";

export default function ChangePasswordPage() {
  const { logout } = useAuth();

  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (submitting) return;

    setError("");

    // Kiểm tra xác nhận mật khẩu
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    // Không sử dụng lại mật khẩu hiện tại
    if (oldPassword === newPassword) {
      setError("Mật khẩu mới phải khác mật khẩu hiện tại.");

      return;
    }

    setSubmitting(true);

    try {
      await changePassword(oldPassword, newPassword);

      // Kết thúc phiên hiện tại
      logout();

      // Yêu cầu người dùng đăng nhập lại
      navigate(
        location.pathname.startsWith("/admin") ? "/admin/login" : "/login",
        {
          replace: true,
          state: {
            message: "Đổi mật khẩu thành công. Vui lòng đăng nhập lại.",
          },
        },
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-heading">
          <span className="auth-brand">Marcus Bookstore</span>

          <h1>Đổi mật khẩu</h1>

          <p>Bảo vệ tài khoản bằng mật khẩu mới.</p>
        </div>

        <label>
          Mật khẩu hiện tại
          <input
            type="password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu hiện tại"
            value={oldPassword}
            disabled={submitting}
            onChange={(e) => setOldPassword(e.target.value)}
            required
          />
        </label>

        <label>
          Mật khẩu mới
          <input
            type="password"
            autoComplete="new-password"
            placeholder="Nhập mật khẩu mới"
            value={newPassword}
            disabled={submitting}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <small className="auth-hint">
            Tối thiểu 8 ký tự, có chữ cái và chữ số.
          </small>
        </label>

        <label>
          Xác nhận mật khẩu mới
          <input
            type="password"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu mới"
            value={confirmPassword}
            disabled={submitting}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </label>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button className="btn auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Đang xử lý..." : "Đổi mật khẩu"}
        </button>

        <p className="auth-switch">
          <Link to="/">Quay về trang chủ</Link>
        </p>
      </form>
    </section>
  );
}
