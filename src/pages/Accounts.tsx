import { useState } from "react";
import { useData } from "../hooks/useData";
import { useAction } from "../hooks/useAction";
import type { User } from "../types/auth";
export function Sessions() {
  const { data, error, reload } =
    useData<
      {
        id: string;
        currentSession: number;
        createdAt: string;
        expiresAt: string;
      }[]
    >("/auth/sessions");
  const { message, act } = useAction(reload);
  return (
    <section className="panel">
      <h1>Phiên đăng nhập</h1>
      <p role="status">{error || message || (!data ? "Đang tải…" : "")}</p>
      {data?.map((s) => (
        <article key={s.id}>
          Từ{" "}
          {new Date(s.createdAt).toLocaleString("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh",
          })}{" "}
          · Hết hạn{" "}
          {new Date(s.expiresAt).toLocaleString("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh",
          })}{" "}
          {s.currentSession ? (
            " · Phiên này"
          ) : (
            <button
              onClick={() =>
                act(
                  "delete",
                  "/auth/sessions/" + s.id,
                  undefined,
                  "Đăng xuất phiên này?",
                )
              }
            >
              Đăng xuất phiên khác
            </button>
          )}
        </article>
      ))}
    </section>
  );
}
const options = (
  <>
    <option value="order_staff">Nhân viên đơn hàng</option>
    <option value="inventory_staff">Nhân viên kho</option>
    <option value="admin">Quản trị viên</option>
  </>
);
export function Accounts({ staff = false }) {
  const [q, search] = useState(""),
    [page, go] = useState(1);
  const { data, error, reload } = useData<(User & { status: string })[]>(
    "/users?staff=" +
      Number(staff) +
      "&page=" +
      page +
      "&q=" +
      encodeURIComponent(q),
  );
  const { act, busy, message } = useAction(reload);
  return (
    <section className="panel">
      <h1>{staff ? "Nhân viên" : "Khách hàng"}</h1>
      <details>
        <summary>Tạo tài khoản</summary>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            if (
              await act(
                "post",
                "/users",
                Object.fromEntries(new FormData(form)),
                "Xác nhận cấp tài khoản?",
              )
            )
              form.reset();
          }}
        >
          <label>
            Họ tên
            <input name="fullName" required />
          </label>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Mật khẩu khởi tạo
            <input
              type="password"
              autoComplete="new-password"
              name="password"
              minLength={8}
              required
            />
          </label>
          {staff ? (
            <select aria-label="Vai trò" name="role">
              {options}
            </select>
          ) : (
            <input type="hidden" name="role" value="customer" />
          )}
          <button disabled={busy}>Tạo</button>
        </form>
        <p>
          Giao mật khẩu riêng cho chủ tài khoản và yêu cầu đổi ngay khi đăng
          nhập.
        </p>
      </details>
      <input
        type="search"
        aria-label="Tìm tên hoặc email"
        placeholder="Tìm tên hoặc email"
        value={q}
        onChange={(e) => {
          search(e.target.value);
          go(1);
        }}
      />
      <p role="status">
        {error ||
          message ||
          (!data ? "Đang tải…" : !data.length ? "Không có tài khoản" : "")}
      </p>
      {data?.map((u) => (
        <article className="rowwrap" key={u.id}>
          <strong>{u.fullName}</strong>
          {u.email}
          <button
            onClick={() => {
              const fullName = prompt("Họ tên", u.fullName);
              if (fullName) void act("patch", "/users/" + u.id, { fullName });
            }}
          >
            Sửa tên
          </button>
          {staff && (
            <select
              aria-label={"Quyền " + u.fullName}
              value={u.role}
              onChange={(e) =>
                act(
                  "patch",
                  "/users/" + u.id,
                  { role: e.target.value },
                  "Đổi quyền và thu hồi các phiên?",
                )
              }
            >
              {options}
            </select>
          )}
          <button
            disabled={busy}
            onClick={() =>
              act(
                "patch",
                "/users/" + u.id,
                { status: u.status === "active" ? "locked" : "active" },
                "Xác nhận thay đổi trạng thái?",
              )
            }
          >
            {u.status === "active" ? "Khóa" : "Mở khóa"}
          </button>
        </article>
      ))}
      <button disabled={page === 1} onClick={() => go(page - 1)}>
        Trước
      </button>{" "}
      {page}{" "}
      <button disabled={data?.length !== 20} onClick={() => go(page + 1)}>
        Sau
      </button>
    </section>
  );
}
