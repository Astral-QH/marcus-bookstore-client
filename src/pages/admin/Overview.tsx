import { Link } from "react-router";
import { useState } from "react";
import { Icon, type SymbolName } from "../../components/AdminIcon";
import { useData } from "../../hooks/useData";
import { formatPrice } from "../../utils/format";
import type { OrderStatus } from "../../types/api";
import study from "../../assets/study.svg";

const states: Record<OrderStatus, [string, string, string]> = {
  pending: ["Chờ xác nhận", "#df9a3a", "#84500e"],
  confirmed: ["Đã xác nhận", "#6483c3", "#395892"],
  preparing: ["Đang đóng gói", "#9275b6", "#6f4f93"],
  shipping: ["Đang giao", "#4c9ca1", "#24676b"],
  done: ["Hoàn thành", "#42896d", "#2a644d"],
  cancelled: ["Đã hủy", "#b0545b", "#95383f"],
};
type Dashboard = {
  books?: number;
  low?: number;
  emptyStock?: number;
  customers?: number;
  sales?: number | string;
  orders?: { status: OrderStatus; count: number }[];
  recent?: {
    id: number;
    createdAt: string;
    total: number;
    status: OrderStatus;
  }[];
  restock?: { id: number; name: string; image: string; stock: number }[];
};
const timeZone = "Asia/Ho_Chi_Minh";
function Stat({
  icon,
  label,
  value,
  path,
  tone,
}: {
  icon: SymbolName;
  label: string;
  value: string | number;
  path: string;
  tone: string;
}) {
  return (
    <Link className={"mc-stat " + tone} to={"/admin/" + path}>
      <span className="mc-tile">
        <Icon name={icon} size={22} />
      </span>
      <span>
        {label}
        <strong>{value}</strong>
      </span>
      <Icon name="next" size={15} />
    </Link>
  );
}
function Heading({
  title,
  path,
  label,
}: {
  title: string;
  path: string;
  label: string;
}) {
  return (
    <div className="mc-heading">
      <h2>{title}</h2>
      <Link to={"/admin/" + path}>
        {label}
        <Icon name="arrow" size={15} />
      </Link>
    </div>
  );
}
function OrderChart({
  orders,
  total,
}: {
  orders: NonNullable<Dashboard["orders"]>;
  total: number;
}) {
  const rows = (Object.keys(states) as OrderStatus[]).map((status) => ({
    status,
    count: orders.find((o) => o.status === status)?.count ?? 0,
  }));
  const segments = rows.map(({ status, count }, i) => {
    const start = rows.slice(0, i).reduce((sum, row) => sum + row.count, 0);
    const length = (100 * count) / (total || 1);
    return (
      count > 0 && (
        <circle
          key={status}
          cx="72"
          cy="72"
          r="59"
          pathLength="100"
          fill="none"
          stroke={states[status][1]}
          strokeWidth="17"
          strokeDasharray={
            String(
              length === 100 ? 100 : Math.max(length * 0.8, length - 0.8),
            ) + " 100"
          }
          strokeDashoffset={(-100 * start) / total}
          transform="rotate(-90 72 72)"
        />
      )
    );
  });
  return (
    <section className="mc-card">
      <Heading title="Trạng thái đơn hàng" path="orders" label="Tất cả đơn" />
      <div className="mc-distribution">
        <div className="mc-ring">
          <svg viewBox="0 0 144 144" aria-hidden="true">
            <circle
              cx="72"
              cy="72"
              r="59"
              stroke="#f2efeb"
              strokeWidth="17"
              fill="none"
            />
            {segments}
          </svg>
          <span>
            <b>{total}</b>Đơn hàng
          </span>
        </div>
        <div className="mc-legend">
          {rows.map(({ status, count }) => (
            <Link key={status} to={"/admin/orders?status=" + status}>
              <i style={{ background: states[status][1] }} />
              {states[status][0]}
              <b>{count}</b>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
function StockChart({
  books,
  low,
  empty,
}: {
  books: number;
  low: number;
  empty: number;
}) {
  const groups: [string, number, string][] = [
    ["Đủ hàng", books - low, "#397c68"],
    ["Sắp hết", low - empty, "#e3a346"],
    ["Hết hàng", empty, "#b0545b"],
  ];
  return (
    <section className="mc-card">
      <Heading
        title="Tình hình kho sách"
        path="inventory"
        label="Quản lý kho"
      />
      <div className="mc-stock">
        <div className="mc-stock-title">
          <strong>{books}</strong> đầu sách đang bán
        </div>
        <div className="mc-track" aria-hidden="true">
          {groups.map(
            ([key, n, color]) =>
              n > 0 && <i key={key} style={{ flex: n, background: color }} />,
          )}
        </div>
        {groups.map(([label, n, color]) => (
          <div className="mc-stock-row" key={label}>
            <i style={{ background: color }} />
            {label}
            <b>{n}</b>
            <small>{books ? Math.round((100 * n) / books) + "%" : "—"}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
function Recent({ orders }: { orders: NonNullable<Dashboard["recent"]> }) {
  return (
    <section className="mc-card">
      <Heading title="Đơn hàng gần đây" path="orders" label="Xem tất cả" />
      {!orders.length ? (
        <p>Chưa có đơn hàng.</p>
      ) : (
        <div className="mc-list">
          <div className="mc-line mc-columns">
            <span>Mã đơn</span>
            <span>Ngày tạo</span>
            <span>Giá trị</span>
            <span>Trạng thái</span>
          </div>
          {orders.map((o) => (
            <Link className="mc-line" key={o.id} to={"/admin/orders/" + o.id}>
              <b>#{o.id}</b>
              <time dateTime={o.createdAt}>
                {new Date(o.createdAt).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  timeZone,
                })}
              </time>
              <span>{formatPrice(o.total)}</span>
              <span
                className="mc-chip"
                style={{
                  color: states[o.status][2],
                  background: states[o.status][1] + "20",
                }}
              >
                {states[o.status][0]}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
function Restock({ books }: { books: NonNullable<Dashboard["restock"]> }) {
  return (
    <section className="mc-card">
      <Heading title="Sách cần nhập" path="inventory" label="Xem kho" />
      {!books.length && <p>Không có sách dưới ngưỡng cảnh báo.</p>}
      {books.map((b) => (
        <Link
          className="mc-restock"
          key={b.id}
          to={"/admin/inventory?keyword=" + encodeURIComponent(b.name)}
        >
          <img src={b.image || "/favicon.svg"} alt="" loading="lazy" />
          <strong>{b.name}</strong>
          <span className={"mc-chip " + (b.stock ? "few" : "out")}>
            {b.stock ? "Còn " + b.stock : "Hết hàng"}
          </span>
          <Icon name="next" size={15} />
        </Link>
      ))}
    </section>
  );
}
export default function Overview() {
  const { data: d, error, reload } = useData<Dashboard>("/admin");
  const [date] = useState(() =>
    new Date().toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone,
    }),
  );
  const total = d?.orders?.reduce((n, o) => n + o.count, 0) ?? 0;
  const count = (status: OrderStatus) =>
    d?.orders?.find((o) => o.status === status)?.count ?? 0;
  return (
    <div className="mc-overview">
      <section className="mc-hero">
        <div>
          <h1>Tổng quan</h1>
          <p>
            <Icon name="calendar" size={16} />
            {date}
          </p>
        </div>
        <img src={study} alt="" />
      </section>
      {error ? (
        <div className="mc-card" role="alert">
          {error}{" "}
          <button className="mc-retry" onClick={reload}>
            Thử lại
          </button>
        </div>
      ) : !d ? (
        <p role="status">Đang tải số liệu…</p>
      ) : (
        <>
          <div className="mc-stats">
            {d.sales != null && (
              <Stat
                icon="cash"
                label="Doanh số hoàn thành"
                value={formatPrice(Number(d.sales))}
                path="reports"
                tone="green"
              />
            )}
            {d.orders && (
              <Stat
                icon="orders"
                label="Tổng đơn hàng"
                value={total}
                path="orders"
                tone="gold"
              />
            )}
            {d.books != null && (
              <Stat
                icon="book"
                label="Đầu sách"
                value={d.books}
                path="products"
                tone="wine"
              />
            )}
            {d.customers != null && (
              <Stat
                icon="customers"
                label="Khách hàng"
                value={d.customers}
                path="customers"
                tone="blue"
              />
            )}
            {d.sales == null && d.orders && (
              <>
                <Stat
                  icon="clock"
                  label="Chờ xác nhận"
                  value={count("pending")}
                  path="orders?status=pending"
                  tone="wine"
                />
                <Stat
                  icon="inventory"
                  label="Đang đóng gói"
                  value={count("preparing")}
                  path="orders?status=preparing"
                  tone="blue"
                />
                <Stat
                  icon="store"
                  label="Đang giao"
                  value={count("shipping")}
                  path="orders?status=shipping"
                  tone="green"
                />
              </>
            )}
            {d.sales == null && d.books != null && (
              <>
                <Stat
                  icon="inventory"
                  label="Đủ hàng"
                  value={d.books - (d.low ?? 0)}
                  path="inventory"
                  tone="green"
                />
                <Stat
                  icon="clock"
                  label="Sắp hết"
                  value={(d.low ?? 0) - (d.emptyStock ?? 0)}
                  path="inventory"
                  tone="gold"
                />
                <Stat
                  icon="alert"
                  label="Hết hàng"
                  value={d.emptyStock ?? 0}
                  path="inventory"
                  tone="blue"
                />
              </>
            )}
          </div>
          <div className="mc-panels">
            {d.orders && <OrderChart orders={d.orders} total={total} />}
            {d.books != null && (
              <StockChart
                books={d.books}
                low={d.low ?? 0}
                empty={d.emptyStock ?? 0}
              />
            )}
            {d.recent && <Recent orders={d.recent} />}
            {d.restock && <Restock books={d.restock} />}
          </div>
        </>
      )}
    </div>
  );
}
