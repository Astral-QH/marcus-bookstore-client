import { useState } from "react";
import { useAction } from "../../hooks/useAction";
import { useData } from "../../hooks/useData";
import type { Category, ProductPage } from "../../types/api";
function Directory({ path, title }: { path: string; title: string }) {
  const { data, error, reload } = useData<Category[]>(
      path.replace("/admin/", "/catalog/"),
    ),
    { act, message } = useAction(reload);
  const [q, set] = useState(""),
    [page, go] = useState(0);
  const list =
    data?.filter((x) => x.name.toLowerCase().includes(q.toLowerCase())) ?? [];
  return (
    <div>
      <h2>{title}</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          if (await act("post", path, Object.fromEntries(new FormData(form))))
            form.reset();
        }}
      >
        <input name="name" aria-label={title} placeholder="Tên mới" required />
        <button>Thêm</button>
      </form>
      <p role="status">{error || message || (!data ? "Đang tải…" : "")}</p>
      <input
        placeholder="Lọc tên"
        aria-label={"Lọc " + title}
        onChange={(e) => {
          set(e.target.value);
          go(0);
        }}
      />
      {list.slice(page, page + 10).map((x) => (
        <article className="rowwrap" key={x.id}>
          {x.name}
          <button
            onClick={() => {
              const name = prompt(title, x.name);
              if (name) void act("put", path + "/" + x.id, { name });
            }}
          >
            Sửa
          </button>
          <button
            onClick={() =>
              act("delete", path + "/" + x.id, undefined, "Xóa " + x.name + "?")
            }
          >
            Xóa
          </button>
        </article>
      ))}
      <button disabled={!page} onClick={() => go(page - 10)}>
        Trước
      </button>
      <button disabled={page + 10 >= list.length} onClick={() => go(page + 10)}>
        Sau
      </button>
    </div>
  );
}
export function Catalog() {
  return (
    <section className="panel">
      <h1>Danh mục sách</h1>
      <div className="metrics">
        <Directory path="/categories" title="Thể loại" />
        <Directory path="/admin/authors" title="Tác giả" />
        <Directory path="/admin/publishers" title="Nhà xuất bản" />
      </div>
    </section>
  );
}
export function Inventory() {
  const [q, set] = useState(
      () => new URLSearchParams(location.search).get("keyword") ?? "",
    ),
    [page, go] = useState(1);
  const books = useData<ProductPage>(
    "/admin/products?page=" + page + "&keyword=" + encodeURIComponent(q),
  );
  const { data, error, reload } = useData<{
    threshold: number;
    items: { id: number; name: string; stock: number }[];
    moves: {
      id: number;
      name: string;
      delta: number;
      reason: string;
      actor: number;
      createdAt: string;
    }[];
  }>("/admin/inventory");
  const { act, message, busy } = useAction(() => {
    books.reload();
    reload();
  });
  return (
    <section className="panel">
      <h1>Quản lý kho</h1>
      <p role="status">
        {error || books.error || message || (!data ? "Đang tải…" : "")}
      </p>
      <details className="mc-alerts">
        <summary>
          Cảnh báo tồn kho{" "}
          {data &&
            "· " +
              data.items.length +
              " đầu sách" +
              (data.items.length === 50 ? " hiển thị" : "") +
              " (≤ " +
              data.threshold +
              " cuốn)"}
        </summary>
        <div>
          {data?.items.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={(e) => {
                set(p.name);
                go(1);
                e.currentTarget.closest("details")?.removeAttribute("open");
              }}
            >
              {p.name}
              <span className={"mc-chip " + (p.stock ? "few" : "out")}>
                {p.stock} cuốn
              </span>
            </button>
          ))}
        </div>
        {!data?.items.length && <p>Không có cảnh báo</p>}
      </details>
      <h2>Điều chỉnh số lượng</h2>
      <input
        type="search"
        placeholder="Tìm sách"
        aria-label="Tìm sách"
        value={q}
        onChange={(e) => {
          set(e.target.value);
          go(1);
        }}
      />
      {books.data?.items.map((b) => (
        <form
          key={b.id}
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              d = new FormData(form);
            if (
              await act(
                "patch",
                "/products/" + b.id + "/stock",
                { delta: Number(d.get("delta")), reason: d.get("reason") },
                "Ghi thay đổi tồn kho?",
              )
            )
              form.reset();
          }}
        >
          <img src={b.image || "/favicon.svg"} alt="" loading="lazy" />
          <strong>
            {b.name}
            <small>
              #{b.id} · Còn {b.stock} cuốn
            </small>
          </strong>
          <input
            type="number"
            name="delta"
            placeholder="Nhập (+) / xuất (-)"
            aria-label="Số lượng thay đổi"
            required
          />
          <input
            name="reason"
            placeholder="Lý do"
            aria-label="Lý do"
            required
          />
          <button disabled={busy}>Ghi kho</button>
        </form>
      ))}
      <button disabled={page === 1} onClick={() => go(page - 1)}>
        Trước
      </button>
      {page}
      <button
        disabled={page >= (books.data?.totalPages ?? 1)}
        onClick={() => go(page + 1)}
      >
        Sau
      </button>
      <details>
        <summary>Biến động kho gần đây ({data?.moves.length ?? 0})</summary>
        {data?.moves.map((m) => (
          <p key={m.id}>
            {new Date(m.createdAt).toLocaleString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
            })}{" "}
            · {m.name} · {m.delta > 0 ? "+" : ""}
            {m.delta} · {m.reason} {m.actor && " · #" + m.actor}
          </p>
        ))}
      </details>
    </section>
  );
}
