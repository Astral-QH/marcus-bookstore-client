import { Link, NavLink } from "react-router";
import { useCart } from "../hooks/useCart";

export default function Header() {
  const { count, notification } = useCart();

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          Marcus<span>Bookstore</span>
        </Link>

        <nav className="nav">
          <NavLink to="/" end>
            Trang chủ
          </NavLink>

          <NavLink to="/products">Sách</NavLink>

          <NavLink to="/about">Giới thiệu</NavLink>
        </nav>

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
    </header>
  );
}
