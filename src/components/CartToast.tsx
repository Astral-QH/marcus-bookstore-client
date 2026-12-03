import { Link } from "react-router";
import { useCart } from "../hooks/useCart";

export default function CartToast() {
  const { notification, dismissNotification } = useCart();

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {notification && (
        <div key={notification.id} className="cart-toast">
          <img
            className="toast-cover"
            src={notification.product.image}
            alt={notification.product.name}
          />

          <div className="toast-content">
            <span className="toast-status">✓ Đã thêm vào giỏ</span>

            <strong className="toast-name">{notification.product.name}</strong>

            <span className="toast-quantity">
              Số lượng: {notification.quantity}
            </span>

            <Link
              to="/cart"
              className="toast-link"
              onClick={dismissNotification}
            >
              Xem giỏ sách ↗
            </Link>
          </div>

          <button
            type="button"
            className="toast-close"
            aria-label="Đóng thông báo"
            onClick={dismissNotification}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
