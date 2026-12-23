import { Link } from "react-router";
import { Icon } from "../components/AdminIcon";
export default function AboutPage() {
  return (
    <section className="container story">
      <div>
        <span>Về Marcus Bookstore</span>
        <h1>
          Một cuốn sách,
          <br />
          một góc nhìn.
        </h1>
      </div>
      <article>
        <h2>Tìm cuốn sách tiếp theo</h2>
        <p>
          Ở Marcus, bạn có thể dạo qua từng thể loại, từ văn học, kỹ năng sống
          đến kinh doanh. Nếu chỉ nhớ hình bìa, hãy thử tìm bằng ảnh trong Tủ
          sách.
        </p>
        <Link to="/products" className="btn">
          Khám phá tủ sách <Icon name="arrow" />
        </Link>
      </article>
      <article>
        <h2>Giữ lại những cuốn bạn yêu</h2>
        <p>
          Đăng nhập để lưu sách yêu thích, theo dõi tiến độ đọc và xem lại những
          cuốn sách bạn đã ghé qua.
        </p>
        <Link to="/account/reading" className="btn">
          Kệ đọc của tôi <Icon name="book" />
        </Link>
      </article>
      <details>
        <summary>Thông tin dự án</summary>
        <p>Marcus Bookstore Client · Công nghệ lập trình hiện đại</p>
        <p>React, TypeScript, Vite, React Router và Context API</p>
      </details>
    </section>
  );
}
