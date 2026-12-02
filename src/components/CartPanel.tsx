import type { CartItem } from "../utils/cart";
import { calcTotal } from "../utils/cart";
import { formatPrice } from "../utils/format";

type Props = {
  items: CartItem[];

  onChangeQuantity: (
    productId: number,
    quantity: number
  ) => void;

  onRemove: (productId: number) => void;
  onClose: () => void;
};

export default function CartPanel({
  items,
  onChangeQuantity,
  onRemove,
  onClose,
}: Props) {
  return (
    <aside className="cart-panel">
      {/* Tiêu đề giỏ hàng */}
      <div className="cart-head">
        <h2>Giỏ sách</h2>

        <button
          className="icon-btn"
          onClick={onClose}
          aria-label="Đóng giỏ hàng"
        >
          ✕
        </button>
      </div>

      {/* Danh sách sản phẩm */}
      {items.length === 0 ? (
        <p className="empty">
          Giỏ hàng đang trống.
        </p>
      ) : (
        <ul className="cart-list">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="cart-item">

              <img
                className="cart-cover"
                src={product.image}
                alt={product.name}
              />

              <div className="cart-info">
                <strong>{product.name}</strong>

                <p>{formatPrice(product.price)}</p>

                {/* Tăng giảm số lượng */}
                <div className="qty">
                  <button
                    aria-label="Giảm số lượng"
                    onClick={() =>
                      onChangeQuantity(
                        product.id,
                        quantity - 1
                      )
                    }
                  >
                    −
                  </button>

                  <span>{quantity}</span>

                  <button
                    aria-label="Tăng số lượng"
                    disabled={quantity >= product.stock}
                    onClick={() =>
                      onChangeQuantity(
                        product.id,
                        quantity + 1
                      )
                    }
                  >
                    +
                  </button>
                </div>

                <button
                  className="link-btn"
                  onClick={() => onRemove(product.id)}
                >
                  Xóa
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Tổng tiền */}
      <div className="cart-total">
        <span>Tổng cộng</span>

        <strong>
          {formatPrice(calcTotal(items))}
        </strong>
      </div>
    </aside>
  );
}