import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import ProductList from "../components/ProductList";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { add, items } = useCart();

  const [product, setProduct] = useState<Product | undefined>(undefined);

  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Tải thông tin sách và sách tương tự
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");
    setProduct(undefined);
    setRelatedProducts([]);
    setQuantity(1);

    getProducts()
      .then((products) => {
        if (cancelled) return;

        const currentProduct = products.find((p) => p.id === Number(id));

        setProduct(currentProduct);

        // BTVN 2 - Lấy tối đa 3 sách cùng danh mục
        if (currentProduct) {
          const related = products
            .filter(
              (p) =>
                p.category === currentProduct.category &&
                p.id !== currentProduct.id,
            )
            .slice(0, 3);

          setRelatedProducts(related);
        }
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
    <>
      <section className="container">
        <div className="breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>

          <Link to="/products">Sách</Link>
          <span>/</span>

          <Link to={`/category/${encodeURIComponent(product.category)}`}>
            {product.category}
          </Link>

          <span>/</span>
          <span>{product.name}</span>
        </div>

        <div className="detail">
          <div className="detail-cover">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="detail-info">
            {/* BTVN 1 - Link danh mục */}
            <Link
              to={`/category/${encodeURIComponent(product.category)}`}
              className="product-category category-detail-link"
            >
              {product.category}
            </Link>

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

      {/* BTVN 2 - Sách tương tự */}
      {relatedProducts.length > 0 && (
        <div className="related-products">
          <ProductList title="Sách tương tự" items={relatedProducts} />
        </div>
      )}
    </>
  );
}
