import { useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router";

import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";

export default function Header() {
  const { count, notification } = useCart();
  const { user, loading, logout } = useAuth();

  const navigate = useNavigate();
  const headerRef = useRef<HTMLElement>(null);

  // Đồng bộ chiều cao Header với thanh tìm kiếm sticky
  useEffect(() => {
    const header = headerRef.current;

    if (!header) return;

    const updateHeight = () => {
      document.documentElement.style.setProperty(
        "--header-offset",
        `${header.offsetHeight}px`,
      );
    };

    updateHeight();

    const observer = new ResizeObserver(updateHeight);

    observer.observe(header);

    return () => {
      observer.disconnect();

      document.documentElement.style.removeProperty("--header-offset");
    };
  }, []);

  // Đăng xuất và trở về trang chủ
  const handleLogout = () => {
    logout();

    navigate("/", {
      replace: true,
    });
  };

  return (
    <header className="header" ref={headerRef}>
      <div className="container header-inner">
        {/* Logo */}
        <Link to="/" className="logo">
          Marcus<span>Bookstore</span>
        </Link>

        {/* Điều hướng */}
        <nav className="nav" aria-label="Điều hướng chính">
          <NavLink to="/" end>
            Trang chủ
          </NavLink>

          <NavLink to="/products">Sách</NavLink>

          <NavLink to="/about">Giới thiệu</NavLink>

          {user && <NavLink to="/my-orders">Đơn hàng của tôi</NavLink>}

          {user && <NavLink to="/change-password">Đổi mật khẩu</NavLink>}

          {user?.role === "admin" && (
            <>
              <NavLink to="/admin/products">Quản trị sách</NavLink>

              <NavLink to="/admin/orders">Quản trị đơn hàng</NavLink>
            </>
          )}
        </nav>
        <div className="header-actions">
          {/* Tài khoản */}
          <div className="header-account">
            {loading ? (
              <span className="header-hello">Đang tải...</span>
            ) : user ? (
              <>
                <span className="header-hello" title={user.fullName}>
                  Chào, {user.fullName}
                </span>

                <button
                  type="button"
                  className="logout-btn"
                  onClick={handleLogout}
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <Link to="/login" className="header-login">
                Đăng nhập
              </Link>
            )}
          </div>

          {/* Giỏ sách */}
          <Link
            to="/cart"
            className="cart-link"
            aria-label={`Giỏ sách, ${count} cuốn`}
          >
            <svg
              className="cart-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 7h12l2 14H4L6 7Z" />
              <path d="M9 9V5a3 3 0 0 1 6 0v4" />
            </svg>

            <span className="cart-label">Giỏ sách</span>

            <span
              key={notification?.id ?? "idle"}
              className={`cart-count${notification ? " cart-bump" : ""}`}
            >
              {count}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
