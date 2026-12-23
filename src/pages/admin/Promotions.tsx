import { useState } from "react";
import { useData } from "../../hooks/useData";
import { useAction } from "../../hooks/useAction";
type Voucher = {
  id: number;
  code: string;
  kind: string;
  amount: number;
  minimum: number;
  cap: number;
  quota: number;
  perUser: number;
  starts: string;
  ends: string;
  active: number;
};
const labels = {
  amount: "Mức giảm",
  minimum: "Đơn tối thiểu",
  cap: "Giảm tối đa (đ)",
  quota: "Tổng lượt",
  perUser: "Lượt mỗi khách",
};
export function Promotions() {
  const { data, error, reload } = useData<Voucher[]>("/admin/promotions"),
    { message, act, busy } = useAction(reload);
  const [edit, set] = useState<Voucher>();
  return (
    <section className="panel">
      <h1>Mã giảm giá</h1>
      <form
        key={edit?.id ?? 0}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            d = new FormData(form);
          const body = {
            ...Object.fromEntries(d),
            active: d.has("active"),
            ...Object.fromEntries(
              Object.keys(labels).map((k) => [k, Number(d.get(k))]),
            ),
          };
          if (
            await act(
              edit ? "put" : "post",
              "/admin/promotions" + (edit ? "/" + edit.id : ""),
              body,
              "Lưu điều kiện áp dụng?",
            )
          ) {
            form.reset();
            set(undefined);
          }
        }}
      >
        <label>
          Mã
          <input name="code" defaultValue={edit?.code} required />
        </label>
        <label>
          Loại
          <select name="kind" defaultValue={edit?.kind}>
            <option value="percent">%</option>
            <option value="fixed">VND</option>
          </select>
        </label>
        {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
          <label key={k}>
            {labels[k]}
            <input
              name={k}
              type="number"
              min={k === "minimum" ? 0 : 1}
              defaultValue={edit?.[k]}
              required
            />
          </label>
        ))}
        <label>
          Từ (giờ VN)
          <input
            type="datetime-local"
            name="starts"
            defaultValue={edit?.starts}
            required
          />
        </label>
        <label>
          Đến (giờ VN)
          <input
            type="datetime-local"
            name="ends"
            defaultValue={edit?.ends}
            required
          />
        </label>
        <label>
          Hoạt động
          <input
            name="active"
            type="checkbox"
            defaultChecked={edit ? !!edit.active : true}
          />
        </label>
        <button disabled={busy}>Lưu</button>
        {edit && (
          <button type="button" onClick={() => set(undefined)}>
            Hủy sửa
          </button>
        )}
      </form>
      <p role="status">
        {error ||
          message ||
          (!data ? "Đang tải…" : !data.length ? "Chưa có mã" : "")}
      </p>
      {data?.map((v) => (
        <article key={v.id} className="rowwrap">
          <strong>{v.code}</strong>
          {v.amount}
          {v.kind === "percent" ? "%" : " đ"} · {v.active ? "Bật" : "Tắt"} ·{" "}
          {v.starts} – {v.ends}
          <button onClick={() => set(v)}>Sửa / ngừng áp dụng</button>
          <button
            onClick={() =>
              act(
                "delete",
                "/admin/promotions/" + v.id,
                undefined,
                "Xóa mã chưa sử dụng?",
              )
            }
          >
            Xóa
          </button>
        </article>
      ))}
    </section>
  );
}
export function Settings() {
  const { data, error, reload } = useData<{
      fee: number;
      threshold: number;
      contact: string;
    }>("/admin/settings"),
    { act, message } = useAction(reload);
  return (
    <section className="panel">
      <h1>Cài đặt cửa hàng</h1>
      {data && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            void act(
              "put",
              "/admin/settings",
              {
                fee: Number(d.get("fee")),
                threshold: Number(d.get("threshold")),
                contact: d.get("contact"),
              },
              "Áp dụng cho các đơn mới?",
            );
          }}
        >
          <label>
            Liên hệ
            <input name="contact" defaultValue={data.contact ?? ""} />
          </label>
          <label>
            Phí giao cố định (đ)
            <input
              type="number"
              min="0"
              name="fee"
              required
              defaultValue={data.fee ?? ""}
            />
          </label>
          <label>
            Ngưỡng tồn thấp
            <input
              type="number"
              min="0"
              name="threshold"
              required
              defaultValue={data.threshold}
            />
          </label>
          <button>Lưu</button>
        </form>
      )}
      <p role="status">{message || error || (!data ? "Đang tải…" : "")}</p>
    </section>
  );
}
