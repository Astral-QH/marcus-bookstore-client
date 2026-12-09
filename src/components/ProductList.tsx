import { Link } from "react-router";
import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

type Props = {
  title: string;
  items: Product[];
  viewAllTo?: string;
};

export default function ProductList({ title, items, viewAllTo }: Props) {
  return (
    <section className="container">
      <div className="product-list-heading">
        <h2 className="section-title">
          {title} <small>({items.length})</small>
        </h2>

        {viewAllTo && (
          <Link to={viewAllTo} className="view-all-link">
            Xem tất cả sách
            <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <p className="empty">Không tìm thấy sản phẩm phù hợp.</p>
      ) : (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
