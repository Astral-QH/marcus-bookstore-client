import { Badges } from "../pages/Personal";
import { useEffect, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { Icon } from "./AdminIcon";

export default function Header() {
  const { count } = useCart(),
    { user, loading, logout } = useAuth();
  const navigate = useNavigate(),
    { pathname, search } = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = () => {
      if (menu.current) menu.current.open = false;
    };
    const outside = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) close();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    close();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [pathname, search]);
  return (
    <header className="shop-head">
      <div className="container">
        <Link className="imprint" to="/">
          <i>
            <Icon name="book" size={24} />
          </i>
          <span>
            Marcus<small>Bookstore</small>
          </span>
        </Link>
        <nav aria-label="Điều hướng chính">
          <NavLink end to="/">
            Trang chủ
          </NavLink>
          <NavLink to="/products">Tủ sách</NavLink>
          <NavLink to="/about">Giới thiệu</NavLink>
          {user && user.role !== "customer" && (
            <NavLink to="/admin">Quản lý</NavLink>
          )}
        </nav>
        {pathname !== "/products" && (
          <form
            role="search"
            key={pathname + search}
            onSubmit={(e) => {
              e.preventDefault();
              const term = String(
                new FormData(e.currentTarget).get("keyword"),
              ).trim();
              navigate(
                "/products" +
                  (term ? "?keyword=" + encodeURIComponent(term) : ""),
              );
            }}
          >
            <button aria-label="Tìm kiếm">
              <Icon name="search" />
            </button>
            <input
              type="search"
              name="keyword"
              placeholder="Tìm sách…"
              aria-label="Tìm sách"
            />
          </form>
        )}
        <div className="shop-tools">
          {(!user || user.role === "customer") && (
            <Link
              className="bag"
              to="/cart"
              aria-label={"Giỏ sách, " + count + " cuốn"}
            >
              <Icon name="bag" size={23} />
              <b>{count}</b>
            </Link>
          )}
          {loading ? (
            "…"
          ) : user ? (
            <details ref={menu}>
              <summary>
                <b>{user.fullName.slice(0, 1)}</b>
                <span>{user.fullName}</span>
                <Icon name="down" size={15} />
              </summary>
              <div
                onClick={() => {
                  if (menu.current) menu.current.open = false;
                }}
              >
                {user.role === "customer" ? (
                  <>
                    <Badges />
                    <Link to="/account/reading">Kệ đọc</Link>
                    <Link to="/account/orders">Đơn hàng của tôi</Link>
                    <Link to="/account/notifications">Thông báo</Link>
                    <Link to="/account/sessions">Phiên đăng nhập</Link>
                    <Link to="/account/password">Đổi mật khẩu</Link>
                  </>
                ) : (
                  <Link to="/admin">Quản lý</Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    navigate("/", { replace: true });
                  }}
                >
                  Đăng xuất
                </button>
              </div>
            </details>
          ) : (
            <Link className="sign-in" to="/login">
              <Icon name="profile" />
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
