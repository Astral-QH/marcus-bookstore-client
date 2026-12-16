import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";

import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";

export default function RegisterPage() {
  const { user, loading, register } = useAuth();

  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (submitting) return;

    setError("");

    // Kiểm tra xác nhận mật khẩu
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setSubmitting(true);

    try {
      await register(fullName.trim(), email.trim(), password);

      navigate("/", {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="container status">Đang kiểm tra đăng nhập...</p>;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="container auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-heading">
          <span className="auth-brand">Marcus Bookstore</span>
          <h1>Đăng ký</h1>
          <p>Tạo tài khoản để mua sách và quản lý đơn hàng.</p>
        </div>

        <label>
          Họ và tên
          <input
            type="text"
            autoComplete="name"
            placeholder="Nhập họ và tên"
            value={fullName}
            disabled={submitting}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </label>

        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            placeholder="Nhập địa chỉ email"
            value={email}
            disabled={submitting}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Mật khẩu
          <input
            type="password"
            autoComplete="new-password"
            placeholder="Nhập mật khẩu"
            value={password}
            disabled={submitting}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <small className="auth-hint">
            Tối thiểu 8 ký tự, có chữ cái và chữ số.
          </small>
        </label>

        <label>
          Xác nhận mật khẩu
          <input
            type="password"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu"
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
          {submitting ? "Đang đăng ký..." : "Tạo tài khoản"}
        </button>

        <p className="auth-switch">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </form>
    </section>
  );
}
