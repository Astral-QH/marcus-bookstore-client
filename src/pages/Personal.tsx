import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useData } from "../hooks/useData";
import { useAction } from "../hooks/useAction";
import { api, getErrorMessage } from "../services/api";
type Saved = { id: number; name: string; active: number; stock: number };
type Notice = { id: number; message: string; seen: number; createdAt: string };
type Review = {
  id: number;
  name: string;
  rating: number;
  content: string;
  reason?: string;
};
export type Address = {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  isDefault: number;
};
const Personal = createContext<{
  books?: Saved[];
  notes?: Notice[];
  error?: string;
  reload: () => void;
}>({ reload: () => {} });
export function PersonalProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const uid = user?.role === "customer" ? user.id : null;
  const books = useData<Saved[]>(uid ? "/account/wishlists?viewer=" + uid : ""),
    notes = useData<Notice[]>(
      uid ? "/account/notifications?viewer=" + uid : "",
    );
  return (
    <Personal
      value={{
        books: books.data,
        notes: notes.data,
        error: books.error || notes.error,
        reload: () => {
          books.reload();
          notes.reload();
        },
      }}
    >
      {children}
    </Personal>
  );
}
export function Badges() {
  const { books, notes } = useContext(Personal);
  return (
    <Link to="/account">
      Tài khoản · ♥ {books?.length ?? 0} ·{" "}
      {notes?.filter((n) => !n.seen).length ?? 0} tin mới
    </Link>
  );
}
export function Heart({ id }: { id: number }) {
  const { user } = useAuth(),
    { books, reload } = useContext(Personal),
    { act, busy, message } = useAction(reload);
  if (user?.role !== "customer") return null;
  const saved = books?.some((b) => b.id === id);
  return (
    <>
      <button
        className="heart"
        aria-pressed={!!saved}
        disabled={busy || !books}
        onClick={() =>
          act(saved ? "delete" : "put", "/account/wishlists/" + id)
        }
      >
        <Icon name="heart" size={17} />
        {saved ? "Đã thích" : "Yêu thích"}
      </button>
      {message && !message.startsWith("Đã") && (
        <small role="alert">{message}</small>
      )}
    </>
  );
}
import { Icon, type SymbolName } from "../components/AdminIcon";
export function Account() {
  const { user } = useAuth();
  const icons: Record<string, SymbolName> = {
    "": "profile",
    addresses: "pin",
    orders: "orders",
    wishlists: "heart",
    reading: "book",
    viewed: "clock",
    reviews: "reviews",
    notifications: "bell",
    password: "password",
    sessions: "sessions",
  };
  const links = {
    "": "Hồ sơ",
    addresses: "Địa chỉ",
    orders: "Đơn hàng",
    wishlists: "Yêu thích",
    reading: "Kệ đọc",
    viewed: "Đã xem",
    reviews: "Đánh giá",
    notifications: "Thông báo",
    password: "Mật khẩu",
    sessions: "Phiên đăng nhập",
  };
  return (
    <section className="container reader">
      <aside className="reader-nav">
        <header>
          <b>{user?.fullName.slice(0, 1)}</b>
          <span>
            {user?.fullName}
            <small>Tài khoản của tôi</small>
          </span>
        </header>
        <nav aria-label="Tài khoản">
          {Object.entries(links).map(([k, v]) => (
            <NavLink key={k} end to={k || "."}>
              <Icon name={icons[k]} />
              {v}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="reader-content">
        <Outlet />
      </div>
    </section>
  );
}
export function Profile() {
  const { data: d, error } = useData<{
    fullName: string;
    email: string;
    phone: string;
    avatar: string;
  }>("/account/profile");
  const { act, message } = useAction();
  if (!d) return <p>{error || "Đang tải…"}</p>;
  return (
    <section className="panel">
      <h1>Hồ sơ</h1>
      {d.avatar && (
        <img
          alt="Ảnh đại diện"
          referrerPolicy="no-referrer"
          src={d.avatar}
          width="80"
        />
      )}
      <p>{d.email}</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            await act(
              "put",
              "/account/profile",
              Object.fromEntries(new FormData(e.currentTarget)),
            )
          )
            location.reload();
        }}
      >
        <label>
          Họ tên
          <input required name="fullName" defaultValue={d.fullName} />
        </label>
        <label>
          Điện thoại
          <input name="phone" defaultValue={d.phone ?? ""} />
        </label>
        <label>
          Ảnh đại diện (HTTPS)
          <input type="url" name="avatar" defaultValue={d.avatar ?? ""} />
        </label>
        <button>Lưu hồ sơ</button>
      </form>
      <p role="status">{message}</p>
    </section>
  );
}
export function Addresses() {
  const { data, error, reload } = useData<Address[]>("/account/addresses"),
    { act, message } = useAction(reload);
  const [edit, set] = useState<Address>();
  return (
    <>
      <h1>Sổ địa chỉ</h1>
      <form
        key={edit?.id ?? 0}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            d = new FormData(form);
          if (
            await act(
              edit ? "put" : "post",
              "/account/addresses" + (edit ? "/" + edit.id : ""),
              { ...Object.fromEntries(d), isDefault: d.has("isDefault") },
            )
          ) {
            form.reset();
            set(undefined);
          }
        }}
      >
        <label>
          Người nhận
          <input
            name="customerName"
            defaultValue={edit?.customerName}
            required
          />
        </label>
        <label>
          Điện thoại
          <input name="phone" defaultValue={edit?.phone} required />
        </label>
        <label>
          Địa chỉ
          <input name="address" defaultValue={edit?.address} required />
        </label>
        <label>
          Mặc định
          <input
            name="isDefault"
            type="checkbox"
            defaultChecked={!!edit?.isDefault}
          />
        </label>
        <button>{edit ? "Lưu" : "Thêm"}</button>
        {edit && (
          <button type="button" onClick={() => set(undefined)}>
            Hủy
          </button>
        )}
      </form>
      <p role="status">
        {error ||
          message ||
          (!data ? "Đang tải…" : !data.length ? "Chưa lưu địa chỉ" : "")}
      </p>
      {data?.map((a) => (
        <article key={a.id} className="rowwrap">
          {a.customerName} · {a.phone} · {a.address}{" "}
          {a.isDefault ? "(Mặc định)" : ""}
          <button onClick={() => set(a)}>Sửa</button>
          <button
            onClick={() =>
              act(
                "delete",
                "/account/addresses/" + a.id,
                undefined,
                "Xóa địa chỉ?",
              )
            }
          >
            Xóa
          </button>
        </article>
      ))}
    </>
  );
}
export function SavedBooks({ viewed = false }) {
  const personal = useContext(Personal),
    history = useData<Saved[]>(viewed ? "/account/viewed" : "");
  const data = viewed ? history.data : personal.books,
    path = viewed ? "/account/viewed" : "/account/wishlists";
  const { message, act } = useAction(viewed ? history.reload : personal.reload);
  return (
    <>
      <h1>{viewed ? "Đã xem" : "Yêu thích"}</h1>
      <p role="status">
        {message ||
          history.error ||
          personal.error ||
          (!data ? "Đang tải…" : !data.length ? "Chưa có sách" : "")}
      </p>
      {viewed && !!data?.length && (
        <button
          onClick={() =>
            act("delete", path, undefined, "Xóa toàn bộ lịch sử xem?")
          }
        >
          Xóa lịch sử
        </button>
      )}
      {data?.map((b) => (
        <article className="rowwrap" key={b.id}>
          {b.active ? (
            <Link to={"/products/" + b.id}>
              {b.name}
              {!b.stock && " (Hết hàng)"}
            </Link>
          ) : (
            b.name + " (Ngừng bán)"
          )}
          <button onClick={() => act("delete", path + "/" + b.id)}>Bỏ</button>
        </article>
      ))}
    </>
  );
}
export function Notices() {
  const personal = useContext(Personal),
    {
      data: notes,
      reload,
      error,
    } = useData<Notice[]>("/account/notifications"),
    { act, message } = useAction(() => {
      reload();
      personal.reload();
    });
  return (
    <>
      <h1>Thông báo</h1>
      <p role="status">
        {error ||
          message ||
          (!notes ? "Đang tải…" : !notes.length ? "Không có thông báo" : "")}
      </p>
      {notes?.map((n) => (
        <article key={n.id}>
          {new Date(n.createdAt).toLocaleString("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh",
          })}{" "}
          · {n.message}{" "}
          {!n.seen && (
            <button
              onClick={() => act("patch", "/account/notifications/" + n.id)}
            >
              Đánh dấu đã đọc
            </button>
          )}
        </article>
      ))}
    </>
  );
}
export function Reviews({
  id,
  admin = false,
}: {
  id?: number;
  admin?: boolean;
}) {
  const [page, go] = useState(1);
  const { user } = useAuth(),
    { data, error, reload } = useData<Review[]>(
      "/account/" +
        (admin ? "moderation?page=" + page : id ? "reviews/" + id : "reviews"),
    );
  const { act, message } = useAction(reload);
  useEffect(() => {
    if (id && user?.role === "customer")
      void api.put("/account/viewed/" + id).catch(() => {});
  }, [id, user]);
  return (
    <section className="panel">
      <h2>Đánh giá</h2>
      {id && user?.role === "customer" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              d = new FormData(form);
            if (
              await act("post", "/account/reviews/" + id, {
                rating: Number(d.get("rating")),
                content: d.get("content"),
              })
            )
              form.reset();
          }}
        >
          <label>
            Số sao
            <select name="rating">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Nhận xét sau khi nhận sách
            <textarea name="content" maxLength={1500} required />
          </label>
          <button>Gửi đánh giá</button>
        </form>
      )}
      <p role="status">
        {message ||
          error ||
          (!data ? "Đang tải…" : !data.length ? "Chưa có đánh giá" : "")}
      </p>
      {data?.map((x) => (
        <article key={x.id}>
          <strong>
            {x.name} · {x.rating} ★
          </strong>
          <p>{x.content}</p>
          {admin && (
            <>
              {x.reason}
              <button
                onClick={() => {
                  const reason = x.reason ? null : prompt("Lý do ẩn");
                  if (x.reason || reason)
                    void act(
                      "patch",
                      "/account/moderation/" + x.id,
                      { reason },
                      "Xác nhận kiểm duyệt?",
                    );
                }}
              >
                {x.reason ? "Hiện lại" : "Ẩn"}
              </button>
            </>
          )}
        </article>
      ))}
      {admin && (
        <>
          <button disabled={page === 1} onClick={() => go(page - 1)}>
            Trước
          </button>
          {page}
          <button disabled={data?.length !== 30} onClick={() => go(page + 1)}>
            Sau
          </button>
        </>
      )}
    </section>
  );
}
export function Reset({ forgot = false }) {
  const [message, set] = useState("");
  return (
    <section className="container auth-page">
      <form
        className="auth-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const body = Object.fromEntries(new FormData(e.currentTarget));
          try {
            if (forgot) {
              await api.post("/auth/forgot", body);
              set("Nếu tài khoản hợp lệ, hãy kiểm tra email.");
            } else {
              await api.post("/auth/reset", {
                ...body,
                token: location.hash.slice(1),
              });
              location.replace("/login");
            }
          } catch (err) {
            set(getErrorMessage(err));
          }
        }}
      >
        <h1>{forgot ? "Quên mật khẩu" : "Đặt mật khẩu mới"}</h1>
        {forgot ? (
          <label>
            Email
            <input name="email" type="email" required />
          </label>
        ) : (
          <label>
            Mật khẩu mới
            <input name="password" type="password" required minLength={8} />
          </label>
        )}
        <button className="btn">Xác nhận</button>
        <p role="status">{message}</p>
      </form>
    </section>
  );
}
