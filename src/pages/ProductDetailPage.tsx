import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import type { Product } from "../data/products";
import { getProductById } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { add, items } = useCart();

  const [product, setProduct] = useState<Product | undefined>(undefined);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");
    setProduct(undefined);
    setQuantity(1);

    getProductById(Number(id))
      .then((p) => {
        if (!cancelled) setProduct(p);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <p className="container status">Đang tải thông tin sách...</p>;
  }

  if (error) {
    return (
      <div className="container status error">
        <p>{error}</p>
        <Link to="/">← Về trang chủ</Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container status">
        <h2>Không tìm thấy sách.</h2>
        <Link to="/">← Về trang chủ</Link>
      </div>
    );
  }

  const quantityInCart =
    items.find((item) => item.product.id === product.id)?.quantity ?? 0;

  const availableStock = Math.max(0, product.stock - quantityInCart);

  const validQuantity =
    Number.isInteger(quantity) && quantity >= 1 && quantity <= availableStock;

  const handleBuy = () => {
    if (!validQuantity) return;

    add(product, quantity);
    navigate("/cart");
  };

  return (
    <section className="container">
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <Link to="/products">Sách</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <div className="detail">
        <div className="detail-cover">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="detail-info">
          <span className="product-category">{product.category}</span>

          <h1>{product.name}</h1>

          <p className="product-price detail-price">
            {formatPrice(product.price)}
          </p>

          <p className="detail-description">{product.description}</p>

          <p className="detail-stock">Tồn kho: {product.stock} cuốn</p>

          {quantityInCart > 0 && (
            <p className="detail-stock">
              Đã có trong giỏ: {quantityInCart} cuốn
            </p>
          )}

          {product.stock === 0 ? (
            <span className="badge-out">Hết hàng</span>
          ) : availableStock === 0 ? (
            <p>Đã đạt giới hạn tồn kho.</p>
          ) : (
            <div className="detail-actions">
              <input
                type="number"
                aria-label="Số lượng sách"
                min={1}
                max={availableStock}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />

              <button
                type="button"
                className="btn"
                disabled={!validQuantity}
                onClick={handleBuy}
              >
                Mua ngay
              </button>
            </div>
          )}

          <Link to="/products" className="back-link">
            ← Tiếp tục xem sách
          </Link>
        </div>
      </div>
    </section>
  );
}
