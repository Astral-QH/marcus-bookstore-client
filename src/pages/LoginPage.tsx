import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";

import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";

export default function LoginPage({ management = false }) {
  const { user, loading, login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const sessionExpired =
    new URLSearchParams(location.search).get("expired") === "1";
  const successMessage =
    typeof location.state?.message === "string" ? location.state.message : "";

  // Xác định trang cần quay lại sau khi đăng nhập
  const requestedPath: unknown = location.state?.from;

  const from =
    typeof requestedPath === "string" &&
    requestedPath.startsWith("/") &&
    requestedPath.startsWith("/admin") === management &&
    !requestedPath.startsWith("//") &&
    !requestedPath.includes("\\")
      ? requestedPath
      : management
        ? "/admin"
        : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
      await login(email.trim(), password, management);

      navigate(from, {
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
    return <Navigate to={user.role === "customer" ? "/" : "/admin"} replace />;
  }

  return (
    <section className="container auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-heading">
          <span className="auth-brand">Marcus Bookstore</span>
          <h1>{management ? "Đăng nhập quản lý" : "Đăng nhập"}</h1>
          <p>Chào mừng bạn trở lại.</p>
        </div>
        {sessionExpired && (
          <p className="auth-error" role="alert">
            Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập
            lại.
          </p>
        )}
        {successMessage && (
          <p className="auth-success" role="status">
            {successMessage}
          </p>
        )}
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
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            value={password}
            disabled={submitting}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button className="btn auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>

        <Link to="/forgot">Quên mật khẩu?</Link>
        <p className="auth-switch">
          {management ? (
            <Link to="/">Về cửa hàng</Link>
          ) : (
            <>
              Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
            </>
          )}
        </p>
      </form>
    </section>
  );
}
