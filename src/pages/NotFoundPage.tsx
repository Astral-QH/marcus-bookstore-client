import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <section className="container not-found">
      <span className="error-code">404</span>

      <h1>Trang sách còn bỏ ngỏ.</h1>

      <p>Không tìm thấy trang bạn đang truy cập.</p>

      <Link to="/" className="btn">
        ← Về trang chủ
      </Link>
    </section>
  );
}
