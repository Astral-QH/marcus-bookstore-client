import { Link } from "react-router";

import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const { add, items, notification } = useCart();

  const outOfStock = product.stock <= 0;

  const quantityInCart =
    items.find((item) => item.product.id === product.id)?.quantity ?? 0;

  const reachedStockLimit = quantityInCart >= product.stock;

  // Phản hồi khi sản phẩm vừa được thêm
  const justAdded = notification?.product.id === product.id;

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-image">
        {outOfStock && <span className="out-of-stock">Hết hàng</span>}

        <img
          src={
            product.image ||
            "https://placehold.co/400x600?text=Marcus+Bookstore"
          }
          alt={product.name}
          loading="lazy"
        />
      </Link>

      <div className="product-body">
        <span className="product-category">{product.category}</span>

        <Link to={`/products/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        <p className="product-price">{formatPrice(product.price)}</p>

        <button
          type="button"
          className={`btn${justAdded ? " btn-added" : ""}`}
          disabled={outOfStock || reachedStockLimit}
          onClick={() => add(product)}
        >
          {outOfStock
            ? "Hết hàng"
            : justAdded
              ? "Đã thêm"
              : reachedStockLimit
                ? "Đã đạt giới hạn tồn kho"
                : "Thêm vào giỏ"}
        </button>
      </div>
    </div>
  );
}
