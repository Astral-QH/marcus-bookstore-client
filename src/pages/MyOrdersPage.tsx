import { useEffect, useState } from "react";
import { Link } from "react-router";

import { getMyOrders } from "../services/orderService";
import type { OrderSummary } from "../services/orderService";

import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

// Đồng bộ trạng thái với OrderSuccessPage
const STATUS_LABELS: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  preparing: "Đang đóng gói",
  shipping: "Đang giao hàng",
  done: "Hoàn thành",
  cancelled: "Đã hủy",
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lấy danh sách đơn hàng của tài khoản hiện tại
  useEffect(() => {
    const controller = new AbortController();

    getMyOrders(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setOrders(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <section className="container my-orders-page">
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <span>Đơn hàng của tôi</span>
      </div>

      <h1 className="section-title">Đơn hàng của tôi</h1>

      {/* Trạng thái đang tải */}
      {loading && <p className="status">Đang tải danh sách đơn hàng...</p>}

      {/* Trạng thái lỗi */}
      {!loading && error && (
        <p className="status error" role="alert">
          {error}
        </p>
      )}

      {/* Chưa có đơn hàng */}
      {!loading && !error && orders.length === 0 && (
        <div className="cart-empty-page">
          <h3>Bạn chưa có đơn hàng nào.</h3>

          <p>Khám phá những cuốn sách tại Marcus Bookstore.</p>

          <Link to="/products" className="btn">
            Khám phá sách
          </Link>
        </div>
      )}

      {/* Danh sách đơn hàng */}
      {!loading && !error && orders.length > 0 && (
        <div className="cart-table-wrap">
          <table className="cart-table my-orders-table">
            <thead>
              <tr>
                <th>Mã đơn hàng</th>
                <th>Ngày đặt</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Chi tiết</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <Link to={`/orders/${order.id}`} className="my-order-id">
                      #{order.id}
                    </Link>
                  </td>

                  <td>
                    {new Date(order.createdAt).toLocaleString("vi-VN", {
                      timeZone: "Asia/Ho_Chi_Minh",
                    })}
                  </td>

                  <td>
                    <strong>{formatPrice(order.total)}</strong>
                  </td>

                  <td>
                    <span className={`my-order-status ${order.status}`}>
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                  </td>

                  <td>
                    <Link to={`/orders/${order.id}`} className="my-order-link">
                      Xem chi tiết →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
