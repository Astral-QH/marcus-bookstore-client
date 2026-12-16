import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import type { Product } from "../data/products";

import { getProductById, getProducts } from "../services/productService";

import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import ProductList from "../components/ProductList";

export default function ProductDetailPage() {
  const { id } = useParams();

  return <ProductDetail key={id} id={Number(id)} />;
}

function ProductDetail({ id }: { id: number }) {
  const navigate = useNavigate();
  const { add, items } = useCart();

  const [product, setProduct] = useState<Product | null>(null);

  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [relatedError, setRelatedError] = useState("");
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  // Lấy chi tiết sách trực tiếp từ API
  useEffect(() => {
    const controller = new AbortController();

    getProductById(id, controller.signal)
      .then(async (book) => {
        if (controller.signal.aborted) return;

        setProduct(book);
        setLoading(false);

        // Lấy sách tương tự theo danh mục từ Backend
        if (book.categoryId === undefined) {
          setRelatedLoading(false);
          return;
        }

        try {
          const result = await getProducts(
            {
              categoryId: book.categoryId,
              limit: 4,
            },
            controller.signal,
          );

          if (controller.signal.aborted) return;

          setRelatedProducts(
            result.items.filter((p) => p.id !== book.id).slice(0, 3),
          );
        } catch (err) {
          if (!controller.signal.aborted) {
            setRelatedError(getErrorMessage(err));
          }
        } finally {
          if (!controller.signal.aborted) {
            setRelatedLoading(false);
          }
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(err));
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  // Trạng thái đang tải
  if (loading) {
    return <p className="container status">Đang tải thông tin sách...</p>;
  }

  // Trạng thái lỗi hoặc không tìm thấy sách
  if (error || !product) {
    return (
      <div className="container status error">
        <p>{error || "Không tìm thấy sách."}</p>

        <Link to="/">← Về trang chủ</Link>
      </div>
    );
  }

  // Kiểm tra số lượng sách trong giỏ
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
            <img
              src={
                product.image ||
                "https://placehold.co/400x600?text=Marcus+Bookstore"
              }
              alt={product.name}
            />
          </div>

          <div className="detail-info">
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

      {/* Sách tương tự cùng danh mục */}
      <div className="related-products">
        <ProductList
          title="Sách tương tự"
          items={relatedProducts}
          loading={relatedLoading}
          error={relatedError}
        />
      </div>
    </>
  );
}
