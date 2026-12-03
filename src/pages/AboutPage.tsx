
import { Link } from "react-router";

export default function AboutPage() {
  return (
    <section className="container about-page">

      <span className="about-eyebrow">
        Về chúng tôi
      </span>

      <h1>Marcus Bookstore</h1>

      <div className="about-content">
        <div>
          <h2>Một cuốn sách, một góc nhìn.</h2>

          <p>
            Marcus Bookstore là website giới thiệu
            và kinh doanh sách thuộc các lĩnh vực
            văn học, kỹ năng sống, phát triển
            bản thân và kinh doanh.
          </p>

          <p>
            Website được xây dựng nhằm hỗ trợ
            người dùng tìm kiếm, lựa chọn và
            quản lý sách trong giỏ hàng.
          </p>

          <Link to="/products" className="btn">
            Khám phá sách
          </Link>
        </div>

        <div className="about-note">
          <h3>Thông tin dự án</h3>

          <p>Marcus Bookstore Client</p>

          <p>Môn: Công nghệ lập trình hiện đại</p>

          <p>Công nghệ: React, TypeScript, Vite</p>

          <p>Điều hướng: React Router</p>

          <p>Quản lý trạng thái: Context API</p>
        </div>
      </div>

    </section>
  );
}
