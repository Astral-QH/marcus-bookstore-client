import { useAuth } from "../hooks/useAuth";
import { Icon } from "./AdminIcon";
import { Heart } from "../pages/Personal";
import { Link } from "react-router";

import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const { user, loading: restoring } = useAuth();
  const { add, items, notification } = useCart();

  const outOfStock = product.stock <= 0;

  const quantityInCart =
    items.find((item) => item.product.id === product.id)?.quantity ?? 0;

  const reachedStockLimit = quantityInCart >= product.stock;

  // Phản hồi khi sản phẩm vừa được thêm
  const justAdded = notification?.product.id === product.id;

  const label = outOfStock
    ? "Hết hàng"
    : justAdded
      ? "Đã thêm"
      : reachedStockLimit
        ? "Đã đạt giới hạn tồn kho"
        : "Thêm vào giỏ";
  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-image">
        {outOfStock && <span className="out-of-stock">Hết hàng</span>}

        <img
          src={product.image || "/favicon.svg"}
          alt={product.name}
          loading="lazy"
        />
      </Link>

      <div className="product-body">
        <span className="product-category">{product.category}</span>

        <Link to={`/products/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        {product.rating && (
          <small>
            {Number(product.rating).toFixed(1)} ★ ({product.reviewCount})
          </small>
        )}
        <Heart id={product.id} />
        <p className="product-price">{formatPrice(product.price)}</p>

        {!restoring && (!user || user.role === "customer") && (
          <button
            type="button"
            className="buy-book"
            title={label}
            aria-label={label + " · " + product.name}
            disabled={outOfStock || reachedStockLimit}
            onClick={() => add(product)}
          >
            <Icon name={justAdded ? "check" : "bag"} size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
