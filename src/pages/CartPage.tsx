import { useState } from "react";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

export default function CartPage() {
  const { items, changeQuantity, remove, clear } = useCart();

  const [excluded, set] = useState<number[]>([]);
  const selected = items.filter((i) => !excluded.includes(i.product.id));
  const count = selected.reduce((n, i) => n + i.quantity, 0),
    total = selected.reduce((n, i) => n + i.quantity * i.product.price, 0);
  if (items.length === 0) {
    return (
      <section className="container">
        <h2 className="section-title">Giỏ sách</h2>

        <div className="cart-empty-page">
          <h3>Giỏ sách đang trống.</h3>

          <p>Khám phá và lựa chọn những cuốn sách bạn yêu thích.</p>

          <Link to="/products" className="btn">
            Tiếp tục mua sắm
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container cart-page">
      <h2 className="section-title">
        Giỏ sách <small>({count} cuốn)</small>
      </h2>

      <div className="cart-page-layout">
        <div className="cart-table-wrap">
          <table className="cart-table">
            <thead>
              <tr>
                <th>Sách</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {items.map(({ product, quantity }) => (
                <tr key={product.id}>
                  <td>
                    <input
                      aria-label={"Chọn " + product.name}
                      type="checkbox"
                      checked={!excluded.includes(product.id)}
                      onChange={(e) =>
                        set(
                          e.target.checked
                            ? excluded.filter((x) => x !== product.id)
                            : [...excluded, product.id],
                        )
                      }
                    />
                    <Link to={`/products/${product.id}`} className="cart-book">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                      />

                      <span>{product.name}</span>
                    </Link>
                  </td>

                  <td>{formatPrice(product.price)}</td>

                  <td>
                    <div className="qty">
                      <button
                        type="button"
                        aria-label="Giảm số lượng"
                        onClick={() => changeQuantity(product.id, quantity - 1)}
                      >
                        −
                      </button>

                      <span>{quantity}</span>

                      <button
                        type="button"
                        aria-label="Tăng số lượng"
                        disabled={quantity >= product.stock}
                        onClick={() => changeQuantity(product.id, quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </td>

                  <td>{formatPrice(product.price * quantity)}</td>

                  <td>
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => remove(product.id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="cart-table-actions">
            <Link to="/products" className="back-link">
              ← Tiếp tục mua sắm
            </Link>

            <button type="button" className="clear-cart" onClick={clear}>
              Xóa hết
            </button>
          </div>
        </div>

        <div className="cart-summary">
          <h3>Tóm tắt đơn hàng</h3>

          <div className="summary-row">
            <span>Số lượng sách</span>
            <strong>{count}</strong>
          </div>

          <div className="summary-row">
            <span>Tạm tính</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <div className="summary-total">
            <span>Tổng cộng</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          {count ? (
            <Link
              to={
                "/checkout?ids=" + selected.map((i) => i.product.id).join(",")
              }
              className="btn"
            >
              Đặt hàng
            </Link>
          ) : (
            <p>Chọn sách để đặt hàng.</p>
          )}
        </div>
      </div>
    </section>
  );
}
