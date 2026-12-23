import { Link } from "react-router";
import { Icon } from "./AdminIcon";
import { useData } from "../hooks/useData";
const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { data } = useData<{ contact: string }>("/catalog/contact");
  return (
    <footer className="shop-foot">
      <div className="container">
        <h3>
          <Icon name="book" size={23} />
          Marcus Bookstore
        </h3>
        <nav>
          <Link to="/">Trang chủ</Link>
          <Link to="/products">Tủ sách</Link>
          <Link to="/about">Giới thiệu</Link>
        </nav>

        <p>
          © {CURRENT_YEAR} Marcus Bookstore. Nơi kết nối tri thức và đam mê đọc
          sách.
        </p>

        {data?.contact && <p>{data.contact}</p>}
      </div>
    </footer>
  );
}
