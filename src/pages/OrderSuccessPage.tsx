import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import { useAction } from "../hooks/useAction";
import { useCart } from "../hooks/useCart";
import { getProductById } from "../services/productService";
import type { Order } from "../types/api";

import { getOrderById } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

const STATUS_LABELS: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  preparing: "Đang đóng gói",
  shipping: "Đang giao hàng",
  done: "Hoàn thành",
  cancelled: "Đã hủy",
};

export default function OrderSuccessPage() {
  const { id } = useParams();

  return <OrderDetail key={id} id={Number(id)} />;
}

function OrderDetail({ id }: { id: number }) {
  const { act, message, busy } = useAction(() => location.reload());
  const { add } = useCart();
  const management = location.pathname.startsWith("/admin");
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

        <Link to={management ? "/admin/orders" : "/"}>← Quay lại</Link>
      </div>
    );
  }

  return (
    <section className="container order-success-page">
      <div className="order-success-header">
        {!management && order.status === "pending" && (
          <span className="order-success-icon">✓</span>
        )}

        <h1>
          {!management && order.status === "pending"
            ? "Đặt hàng thành công!"
            : "Thông tin đơn hàng"}
        </h1>

        {!management && <p>Cảm ơn bạn đã lựa chọn Marcus Bookstore.</p>}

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
                <td>
                  {management ? (
                    item.name
                  ) : (
                    <Link to={"/products/" + item.productId}>{item.name}</Link>
                  )}
                </td>
                <td>{formatPrice(item.unitPrice)}</td>
                <td>{item.quantity}</td>

                <td>{formatPrice(item.unitPrice * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="panel">
        <h2>Diễn biến đơn hàng</h2>
        {order.history.map((h, i) => (
          <p key={i}>
            {new Date(h.createdAt).toLocaleString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
            })}{" "}
            · {STATUS_LABELS[h.status]}
          </p>
        ))}
        {!order.history.length && <p>Không có lịch sử đã ghi.</p>}
        {order.subtotal !== null && (
          <p>
            Tiền sách {formatPrice(order.subtotal)} · Giảm{" "}
            {formatPrice(order.discount ?? 0)} {order.voucher} · Phí giao{" "}
            {formatPrice(order.fee ?? 0)}
          </p>
        )}
        <p>
          {order.payment
            ? {
                paid: "COD · Đã thu",
                unpaid: "COD · Chưa thu",
                void: "COD · Đã hủy",
              }[order.payment]
            : "Chưa có thông tin thanh toán"}
        </p>
        {!!order.cancelRequested && <strong>Đang yêu cầu hủy</strong>}
        <p role="status">{message}</p>
        <div className="rowwrap no-print">
          {management &&
            order.status === "done" &&
            order.payment === "unpaid" && (
              <button
                disabled={busy}
                onClick={() =>
                  act(
                    "post",
                    "/orders/" + id + "/collect",
                    {},
                    "Đã nhận đủ tiền COD?",
                  )
                }
              >
                Xác nhận đã thu
              </button>
            )}
          {management && !!order.cancelRequested && (
            <>
              <button
                onClick={() =>
                  act(
                    "patch",
                    "/orders/" + id + "/status",
                    { status: "cancelled" },
                    "Hủy đơn và hoàn kho?",
                  )
                }
              >
                Duyệt hủy
              </button>
              <button
                onClick={() =>
                  act("post", "/orders/" + id + "/decline", {}, "Từ chối hủy?")
                }
              >
                Từ chối hủy
              </button>
            </>
          )}
          {!management &&
            !order.cancelRequested &&
            ["pending", "confirmed"].includes(order.status) && (
              <button
                disabled={busy}
                onClick={() =>
                  act(
                    "post",
                    "/orders/" + id + "/cancel-request",
                    {},
                    "Gửi yêu cầu hủy?",
                  )
                }
              >
                Yêu cầu hủy
              </button>
            )}
          <button onClick={() => window.print()}>In xác nhận nội bộ</button>
          {!management && (
            <button
              onClick={async () => {
                for (const item of order.items) {
                  try {
                    const b = await getProductById(item.productId);
                    if (
                      b.stock &&
                      confirm(
                        "Thêm " +
                          Math.min(b.stock, item.quantity) +
                          " × " +
                          b.name +
                          " · " +
                          formatPrice(b.price) +
                          "/cuốn vào giỏ?",
                      )
                    )
                      add(b, Math.min(b.stock, item.quantity));
                    else if (!b.stock) alert(b.name + " đã hết hàng");
                  } catch (err) {
                    alert(item.name + " · " + getErrorMessage(err));
                  }
                }
              }}
            >
              Chọn mua lại
            </button>
          )}
        </div>
      </section>
      <div className="order-success-total">
        <span>Tổng cộng</span>
        <strong>{formatPrice(order.total)}</strong>
      </div>

      <div className="order-success-actions">
        <Link to={management ? "/admin/orders" : "/products"} className="btn">
          {management ? "Danh sách đơn" : "Tiếp tục mua sắm"}
        </Link>
      </div>
    </section>
  );
}
