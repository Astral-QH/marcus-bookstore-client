import { useEffect, useState } from "react";
import { Link } from "react-router";

import type { OrderStatus } from "../../types/api";
import type { AdminOrderSummary } from "../../services/orderService";

import { getAdminOrders, updateOrderStatus } from "../../services/orderService";

import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao hàng",
  done: "Hoàn thành",
  cancelled: "Đã hủy",
};

// Các thao tác hợp lệ theo trạng thái hiện tại
const ACTIONS: Record<OrderStatus, { status: OrderStatus; label: string }[]> = {
  pending: [
    { status: "confirmed", label: "Xác nhận" },
    { status: "cancelled", label: "Hủy đơn" },
  ],

  confirmed: [
    { status: "shipping", label: "Giao hàng" },
    { status: "cancelled", label: "Hủy đơn" },
  ],

  shipping: [{ status: "done", label: "Hoàn thành" }],

  done: [],
  cancelled: [],
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderSummary[]>([]);

  const [filter, setFilter] = useState<OrderStatus | "">("");

  const [loading, setLoading] = useState(true);

  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [listError, setListError] = useState("");
  const [message, setMessage] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  // Tải danh sách đơn hàng theo bộ lọc
  useEffect(() => {
    const controller = new AbortController();

    getAdminOrders(filter || undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setOrders(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setListError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [filter, reloadKey]);

  // Tải lại danh sách
  const reload = () => {
    setLoading(true);
    setListError("");
    setReloadKey((prev) => prev + 1);
  };

  // Thay đổi bộ lọc
  const handleFilter = (value: OrderStatus | "") => {
    setLoading(true);
    setListError("");
    setError("");
    setMessage("");
    setFilter(value);
  };

  // Cập nhật trạng thái đơn hàng
  const handleUpdate = async (
    order: AdminOrderSummary,
    status: OrderStatus,
  ) => {
    if (loading || updatingId !== null) return;

    // Chỉ cho phép thao tác phù hợp với trạng thái
    if (!ACTIONS[order.status].some((action) => action.status === status)) {
      return;
    }

    // Xác nhận trước khi hủy đơn
    if (status === "cancelled") {
      const confirmed = window.confirm(
        `Hủy đơn hàng #${order.id}? Sản phẩm sẽ được hoàn lại tồn kho.`,
      );

      if (!confirmed) return;
    }

    setUpdatingId(order.id);
    setError("");
    setMessage("");

    try {
      await updateOrderStatus(order.id, status);

      setMessage(
        `Đơn hàng #${order.id} đã được cập nhật: ${STATUS_LABELS[status]}.`,
      );

      reload();
    } catch (err) {
      setError(getErrorMessage(err));

      // Đồng bộ lại nếu trạng thái đã thay đổi
      // từ một phiên quản trị khác
      reload();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section className="container admin-orders-page">
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <span>Quản trị đơn hàng</span>
      </div>

      <h1 className="section-title">Quản trị đơn hàng</h1>

      {/* Bộ lọc trạng thái */}
      <div className="admin-orders-toolbar">
        <label>
          Trạng thái đơn hàng
          <select
            value={filter}
            disabled={updatingId !== null}
            onChange={(e) => handleFilter(e.target.value as OrderStatus | "")}
          >
            <option value="">Tất cả trạng thái</option>

            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="btn"
          disabled={loading || updatingId !== null}
          onClick={reload}
        >
          Tải lại
        </button>

        {!loading && !listError && (
          <span className="admin-orders-count">{orders.length} đơn hàng</span>
        )}
      </div>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="admin-success" role="status">
          {message}
        </p>
      )}

      {loading && <p className="status">Đang tải danh sách đơn hàng...</p>}

      {!loading && listError && (
        <div className="admin-error" role="alert">
          <p>{listError}</p>

          <button type="button" className="btn" onClick={reload}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !listError && orders.length === 0 && (
        <p className="empty">Không có đơn hàng phù hợp.</p>
      )}

      {!loading && !listError && orders.length > 0 && (
        <div className="cart-table-wrap">
          <table className="cart-table admin-orders-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Ngày đặt</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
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

                  <td>{order.customerName}</td>

                  <td>{new Date(order.createdAt).toLocaleString("vi-VN")}</td>

                  <td>
                    <strong>{formatPrice(order.total)}</strong>
                  </td>

                  <td>
                    <span className={`my-order-status ${order.status}`}>
                      {STATUS_LABELS[order.status]}
                    </span>
                  </td>

                  <td>
                    <div className="admin-actions">
                      <Link to={`/orders/${order.id}`} className="btn">
                        Chi tiết
                      </Link>

                      {ACTIONS[order.status].map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          className={
                            action.status === "cancelled"
                              ? "btn admin-delete"
                              : "btn admin-primary"
                          }
                          disabled={updatingId !== null}
                          onClick={() => handleUpdate(order, action.status)}
                        >
                          {updatingId === order.id
                            ? "Đang xử lý..."
                            : action.label}
                        </button>
                      ))}
                    </div>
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
