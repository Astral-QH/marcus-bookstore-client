import { Link } from "react-router";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useAction } from "../hooks/useAction";
import { useData } from "../hooks/useData";
import { api, getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";
type Book = {
  id: number;
  name: string;
  image: string;
  stock: number;
  price: number;
  reason: string;
};
type Item = {
  id: number;
  name: string;
  state: string;
  progress: number;
  finished: number;
};
type Shelf = {
  items: Item[];
  goals: { period: number; goal: number }[];
  personalize: number;
};
export function Suggestions({ book }: { book?: number }) {
  const { user } = useAuth();
  const { data, error } = useData<Book[]>(
    book
      ? "/reading/suggest?book=" + book
      : user?.role === "customer"
        ? "/reading/personal"
        : "/reading/suggest",
  );
  if (!data?.length) return error ? <p role="alert">{error}</p> : null;
  return (
    <section className="panel suggestions">
      <h2>Gợi ý sách</h2>
      <div className="metrics">
        {data.map((b) => (
          <div key={b.id}>
            <Link to={"/products/" + b.id}>
              {b.image && (
                <img
                  className="mini-cover"
                  src={b.image}
                  loading="lazy"
                  alt={b.name}
                />
              )}
              <strong>{b.name}</strong>
            </Link>
            <p>
              {b.reason} · {formatPrice(b.price)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
export function CoverSearch() {
  const [data, set] = useState<Book[]>([]),
    [message, say] = useState(""),
    [busy, lock] = useState(false);
  return (
    <details className="container cover-search">
      <summary>Tìm bằng ảnh bìa</summary>
      <p>
        So sánh màu và bố cục với bìa có trong kho. Ảnh chụp lệch hoặc cắt có
        thể cho kết quả khác. JPEG, PNG, WebP tối đa 4 MB.
      </p>
      <input
        type="file"
        aria-label="Chọn ảnh bìa"
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          set([]);
          e.target.value = "";
          if (file.size > 4194304) {
            say("Ảnh quá lớn");
            return;
          }
          lock(true);
          say("Đang so khớp…");
          try {
            const res = await api.post<Book[]>("/covers", file, {
              headers: { "Content-Type": file.type },
              timeout: 30000,
            });
            set(res.data);
            say(
              res.data.length
                ? "Bìa gần giống"
                : "Không thấy bìa gần giống. Hãy thử tìm theo tên.",
            );
          } catch (err) {
            say(getErrorMessage(err) + " Bạn có thể tìm bằng chữ.");
          } finally {
            lock(false);
          }
        }}
      />
      <p role="status">{message}</p>
      <div className="metrics">
        {data.map((b) => (
          <div key={b.id}>
            <Link to={"/products/" + b.id}>
              <img className="mini-cover" src={b.image} alt={b.name} />
              {b.name} {!b.stock && "· Hết hàng"}
            </Link>
          </div>
        ))}
      </div>
    </details>
  );
}
export function ShelfButton({ id }: { id: number }) {
  const { user } = useAuth(),
    { act, message } = useAction();
  const { data } = useData<Shelf>(user?.role === "customer" ? "/reading" : "");
  if (!data) return null;
  if (data.items.some((b) => b.id === id) || message.startsWith("Đã"))
    return <Link to="/account/reading">Mở kệ đọc</Link>;
  return (
    <>
      <button
        className="heart"
        onClick={() =>
          act("put", "/reading/" + id, { state: "want", progress: 0 })
        }
      >
        ＋ Muốn đọc
      </button>
      {message}
    </>
  );
}
export function Reading() {
  const [year] = useState(() => new Date().getFullYear());
  const { data, error, reload } = useData<Shelf>("/reading"),
    { act, message } = useAction(reload);
  if (!data) return <p>{error || "Đang tải…"}</p>;
  return (
    <>
      <h1>Kệ đọc của tôi</h1>
      <label>
        <input
          type="checkbox"
          checked={!!data.personalize}
          onChange={(e) =>
            act("put", "/reading/preferences", {
              personalize: e.target.checked,
            })
          }
        />{" "}
        Dùng kệ đọc, yêu thích, lịch sử xem, đơn hoàn thành và đánh giá để gợi ý
        sách
      </label>
      <p role="status">{message}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          void act("put", "/reading/goals", {
            period: Number(d.get("period")),
            goal: Number(d.get("goal")),
          });
        }}
      >
        <label>
          Năm
          <input type="number" name="period" defaultValue={year} required />
        </label>
        <label>
          Số sách muốn đọc
          <input type="number" name="goal" min="1" required />
        </label>
        <button>Lưu mục tiêu</button>
      </form>
      {data.goals.map((g) => (
        <p key={g.period}>
          {g.period} · Đã đọc{" "}
          {data.items.filter((b) => b.finished === g.period).length}/{g.goal}{" "}
          cuốn{" "}
          <button
            onClick={() =>
              act(
                "delete",
                "/reading/goals/" + g.period,
                undefined,
                "Xóa mục tiêu?",
              )
            }
          >
            Xóa mục tiêu
          </button>
        </p>
      ))}
      {!data.items.length && (
        <p>Chọn “Muốn đọc” ở trang sách để thêm vào kệ.</p>
      )}
      {data.items.map((b) => (
        <article key={b.id}>
          <strong>{b.name}</strong>
          <form
            key={b.state + b.progress}
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              void act("put", "/reading/" + b.id, {
                state: d.get("state"),
                progress: Number(d.get("progress")),
              });
            }}
          >
            <select
              aria-label="Trạng thái đọc"
              name="state"
              defaultValue={b.state}
            >
              <option value="want">Muốn đọc</option>
              <option value="reading">Đang đọc</option>
              <option value="read">Đã đọc</option>
            </select>
            <label>
              Tiến độ (%)
              <input
                name="progress"
                type="number"
                min="0"
                max="100"
                defaultValue={b.progress}
                required
              />
            </label>
            <button>Lưu</button>
            <button
              type="button"
              onClick={() =>
                act("delete", "/reading/" + b.id, undefined, "Bỏ khỏi kệ?")
              }
            >
              Bỏ khỏi kệ
            </button>
          </form>
        </article>
      ))}
      <Suggestions key={data.personalize} />
    </>
  );
}
