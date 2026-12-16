import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import type { Order } from "../types/api";

import { getOrderById } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

const STATUS_LABELS: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao hàng",
  done: "Hoàn thành",
  cancelled: "Đã hủy",
};

export default function OrderSuccessPage() {
  const { id } = useParams();

  return <OrderDetail key={id} id={Number(id)} />;
}

function OrderDetail({ id }: { id: number }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getOrderById(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setOrder(data);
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
  }, [id]);

  if (loading) {
    return <p className="container status">Đang tải thông tin đơn hàng...</p>;
  }

  if (error || !order) {
    return (
      <div className="container status error">
        <p>{error || "Không tìm thấy đơn hàng."}</p>

        <Link to="/">← Về trang chủ</Link>
      </div>
    );
  }

  return (
    <section className="container order-success-page">
      <div className="order-success-header">
        <span className="order-success-icon">✓</span>

        <h1>
          {order.status === "pending"
            ? "Đặt hàng thành công!"
            : "Thông tin đơn hàng"}
        </h1>

        <p>Cảm ơn bạn đã lựa chọn Marcus Bookstore.</p>

        <strong>Mã đơn hàng: #{order.id}</strong>
      </div>

      <div className="order-information">
        <h3>Thông tin đơn hàng</h3>

        <p>Người nhận: {order.customerName}</p>
        <p>Số điện thoại: {order.phone}</p>
        <p>Địa chỉ: {order.address}</p>

        <p>
          Trạng thái:{" "}
          <strong>{STATUS_LABELS[order.status] || order.status}</strong>
        </p>
      </div>

      <div className="cart-table-wrap">
        <table className="cart-table">
          <thead>
            <tr>
              <th>Sách</th>
              <th>Đơn giá</th>
              <th>Số lượng</th>
              <th>Thành tiền</th>
            </tr>
          </thead>

          <tbody>
            {order.items.map((item) => (
              <tr key={item.productId}>
                <td>{item.name}</td>
                <td>{formatPrice(item.unitPrice)}</td>
                <td>{item.quantity}</td>

                <td>{formatPrice(item.unitPrice * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="order-success-total">
        <span>Tổng cộng</span>
        <strong>{formatPrice(order.total)}</strong>
      </div>

      <div className="order-success-actions">
        <Link to="/products" className="btn">
          Tiếp tục mua sắm
        </Link>
      </div>
    </section>
  );
}
