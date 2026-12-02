type Props = {
  cartCount: number;
  onCartClick: () => void;
};

export default function Header({
  cartCount,
  onCartClick,
}: Props) {
  return (
    <header className="header">
      <div className="container header-inner">
        <a href="/" className="logo">
          Marcus<span>Bookstore</span>
        </a>

        <nav className="nav">
          <a href="/">Trang chủ</a>
          <a href="/products">Sách</a>
          <a href="/about">Giới thiệu</a>
        </nav>

        {/* Nút giỏ sách */}
        <button
          type="button"
          className="cart-link"
          onClick={onCartClick}
          aria-label={`Giỏ sách, ${cartCount} cuốn`}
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

          <span className="cart-label">
            Giỏ sách
          </span>

          <span className="cart-count">
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
}