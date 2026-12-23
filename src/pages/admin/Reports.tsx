import { useState } from "react";
import { useData } from "../../hooks/useData";
import { formatPrice } from "../../utils/format";
type Rank = { name: string; n: number };
type Stats = {
  orders: number;
  completed: number;
  cancelled: number;
  sales: number;
  collected: number;
  average: number | null;
  newCustomers: number;
  repeatBuyers: number;
  books: Rank[];
  categories: Rank[];
  series: { label: string; n: number; sales: number }[];
  byStatus: { status: string; n: number }[];
};
type Entry = {
  id: number;
  actor: number;
  action: string;
  target: string;
  result: string;
  createdAt: string;
};
const statuses: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  preparing: "Đóng gói",
  shipping: "Đang giao",
  done: "Hoàn thành",
  cancelled: "Đã hủy",
};
const day = (offset: number) =>
  new Date(Date.now() + 7 * 3600000 - offset * 86400000)
    .toISOString()
    .slice(0, 10);
function download(rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map(
          (cell) =>
            '"' +
            String(cell)
              .replace(/^([\s]*[=+@-])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const link = document.createElement("a");
  link.download = "marcus.csv";
  link.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function Reports({ audit = false }) {
  const [start, from] = useState(day(29)),
    [end, to] = useState(day(0)),
    [unit, group] = useState("day"),
    [page, go] = useState(1);
  const [filters, set] = useState({ actor: "", action: "", target: "" });
  const range = "?start=" + start + "&end=" + end;
  const stats = useData<Stats>(
    !audit ? "/admin/reports" + range + "&unit=" + unit : "",
  );
  const logs = useData<Entry[]>(
    audit
      ? "/admin/audit-logs" +
          range +
          "&page=" +
          page +
          "&" +
          new URLSearchParams(filters)
      : "",
  );
  return (
    <section className="panel">
      <h1>{audit ? "Nhật ký quản trị" : "Báo cáo bán hàng"}</h1>
      <div className="rowwrap">
        <label>
          Từ (giờ VN)
          <input
            type="date"
            value={start}
            onChange={(e) => {
              from(e.target.value);
              go(1);
            }}
          />
        </label>
        <label>
          Đến
          <input
            type="date"
            value={end}
            onChange={(e) => {
              to(e.target.value);
              go(1);
            }}
          />
        </label>
        {audit ? (
          Object.entries({
            actor: "ID người thao tác",
            action: "Hành động",
            target: "Đối tượng",
          }).map(([k, v]) => (
            <input
              key={k}
              aria-label={v}
              placeholder={v}
              onChange={(e) => {
                set({ ...filters, [k]: e.target.value });
                go(1);
              }}
            />
          ))
        ) : (
          <select
            aria-label="Kỳ"
            value={unit}
            onChange={(e) => group(e.target.value)}
          >
            <option value="day">Ngày</option>
            <option value="month">Tháng</option>
            <option value="year">Năm</option>
          </select>
        )}
      </div>
      <p role="status">
        {logs.error ||
          stats.error ||
          (!logs.data && !stats.data ? "Đang tải…" : "")}
      </p>
      {stats.data && <Metrics d={stats.data} range={start + " – " + end} />}
      {logs.data && (
        <>
          {!logs.data.length && "Chưa có bản ghi"}
          {logs.data.map((l) => (
            <article key={l.id}>
              {new Date(l.createdAt).toLocaleString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh",
              })}{" "}
              · #{l.actor} · {l.action} · {l.target} · {l.result}
            </article>
          ))}
          <button disabled={page === 1} onClick={() => go(page - 1)}>
            Trước
          </button>{" "}
          {page}{" "}
          <button disabled={logs.data.length < 30} onClick={() => go(page + 1)}>
            Sau
          </button>
        </>
      )}
    </section>
  );
}
function Metrics({ d, range }: { d: Stats; range: string }) {
  const metrics = Object.entries({
    "Tổng đơn": d.orders,
    "Hoàn thành": d.completed,
    "Đã hủy": d.cancelled,
    "Tỷ lệ hủy": d.orders
      ? ((100 * d.cancelled) / d.orders).toFixed(1) + "%"
      : "—",
    "Doanh số hoàn thành": formatPrice(Number(d.sales)),
    "Đã thu theo ngày thu": formatPrice(Number(d.collected)),
    "Đơn hoàn thành trung bình":
      d.average === null ? "—" : formatPrice(Number(d.average)),
    "Khách mới": d.newCustomers,
    "Khách có ≥ 2 đơn hoàn thành": d.repeatBuyers,
  });
  const peak = d.series.reduce((max, x) => Math.max(max, Number(x.sales)), 1);
  return (
    <>
      <p>
        Đơn theo ngày tạo. Tiền đã thu theo thời điểm xác nhận. Khách quay lại
        tính trong kỳ.
      </p>
      <button
        onClick={() =>
          download([
            [range],
            ...metrics,
            ["Kỳ", "Số đơn", "Doanh số"],
            ...d.series.map((x) => [x.label, x.n, x.sales]),
            ["Tên", "Số cuốn"],
            ...[...d.books, ...d.categories].map((x) => [x.name, x.n]),
          ])
        }
      >
        Tải CSV
      </button>
      <div className="metrics">
        {metrics.map(([k, v]) => (
          <div key={k}>
            {k}
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <h2>Doanh số theo kỳ</h2>
      {!d.series.length && "Chưa có đơn"}
      {d.series.map((x) => (
        <p key={x.label}>
          {x.label} · {x.n} đơn{" "}
          <meter min={0} max={peak} value={Number(x.sales)} />{" "}
          {formatPrice(Number(x.sales))}
        </p>
      ))}
      <p>
        {d.byStatus
          .map((x) => statuses[x.status] + " (" + x.n + ")")
          .join(" · ")}
      </p>
      <div className="metrics">
        {[d.books, d.categories].map((rows, i) => (
          <div key={i}>
            <h2>{i ? "Thể loại" : "Sách"} bán chạy</h2>
            {!rows.length && "Chưa có dữ liệu"}
            {rows.map((x, j) => (
              <p key={j}>
                {x.name} · {x.n} cuốn
              </p>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
