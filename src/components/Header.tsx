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

        <button
          className="cart-link"
          onClick={onCartClick}
        >
          📚 Giỏ sách ({cartCount})
        </button>
      </div>
    </header>
  );
}