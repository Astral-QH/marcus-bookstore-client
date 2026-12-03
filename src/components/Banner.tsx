import { Link } from "react-router";

export default function Banner() {
  return (
    <section className="container">
      <div className="banner">
        <h1>Mở sách mới, mở thế giới mới!</h1>

        <p>Khám phá những cuốn sách truyền cảm hứng tại Marcus Bookstore.</p>

        <Link to="/products" className="btn">
          Mua ngay
        </Link>
      </div>
    </section>
  );
}
