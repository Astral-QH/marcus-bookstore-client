import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import type { Product } from "../../data/products";
import type { Category } from "../../types/api";

import {
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/productService";

import type { ProductInput } from "../../services/productService";

import { useData } from "../../hooks/useData";
import type { ProductPage } from "../../types/api";
import { api, getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

type ProductForm = {
  name: string;
  price: string;
  stock: string;
  isbn: string;
  year: string;
  publisher: string;
  authors: string[];
  active: boolean;
  categoryId: string;
  image: string;
  description: string;
};

const EMPTY: ProductForm = {
  name: "",
  price: "",
  stock: "0",
  isbn: "",
  year: "",
  publisher: "",
  authors: [],
  active: true,
  categoryId: "",
  image: "",
  description: "",
};

export default function AdminProductsPage() {
  const [page, go] = useState(1),
    [q, search] = useState(""),
    [pages, setPages] = useState(1);
  const authors = useData<Category[]>("/catalog/authors"),
    publishers = useData<Category[]>("/catalog/publishers");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState<ProductForm>(EMPTY);

  const [expanded, expand] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [listError, setListError] = useState("");
  const [message, setMessage] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  // Tải toàn bộ sách và danh mục
  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      api.get<ProductPage>("/admin/products", {
        params: { keyword: q, page },
        signal: controller.signal,
      }),
      getCategories(controller.signal),
    ])
      .then(([productData, categoryData]) => {
        if (!controller.signal.aborted) {
          setProducts(productData.data.items);
          setPages(productData.data.totalPages);
          setCategories(categoryData);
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
  }, [reloadKey, page, q]);

  // Tải lại danh sách sau khi thay đổi dữ liệu
  const reload = () => {
    setLoading(true);
    setListError("");
    setReloadKey((prev) => prev + 1);
  };

  // Cập nhật dữ liệu form
  const handleChange = (name: keyof ProductForm, value: string) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Đưa form về trạng thái thêm mới
  const resetForm = () => {
    setForm(EMPTY);
    setEditingId(null);
    expand(false);
    setError("");
  };

  // Đưa dữ liệu sách cần sửa vào form
  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    expand(true);

    setForm({
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      isbn: product.isbn ?? "",
      year: String(product.publishedYear ?? ""),
      authors: product.authorIds?.split(",") ?? [],
      publisher: String(product.publisherId ?? ""),
      active: Boolean(product.active),
      categoryId: String(product.categoryId ?? ""),
      image: product.image,
      description: product.description ?? "",
    });

    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Thêm hoặc cập nhật sách
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (submitting || loading || listError) return;

    setError("");
    setMessage("");

    const input: ProductInput = {
      name: form.name.trim(),
      price: Number(form.price),
      stock: editingId ? undefined : Number(form.stock),
      active: form.active,
      isbn: form.isbn || null,
      publisherId: Number(form.publisher) || null,
      publishedYear: Number(form.year) || null,
      authorIds: form.authors.map(Number),
      categoryId: Number(form.categoryId),
      image: form.image.trim(),
      description: form.description.trim(),
    };

    setSubmitting(true);

    try {
      if (editingId !== null) {
        await updateProduct(editingId, input);

        setMessage("Đã cập nhật sản phẩm.");
      } else {
        await createProduct(input);

        setMessage("Đã thêm sản phẩm.");
      }

      resetForm();
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Xóa sách
  const handleDelete = async (product: Product) => {
    if (submitting || loading) return;

    const confirmed = window.confirm(`Bạn có chắc muốn ẩn "${product.name}"?`);

    if (!confirmed) return;

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      await deleteProduct(product.id);

      if (editingId === product.id) {
        resetForm();
      }

      setMessage("Đã ẩn sản phẩm.");
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container admin-products-page">
      <div className="mc-titlebar">
        <h1 className="section-title">Quản lý sách</h1>
        <button
          className="btn admin-primary"
          aria-expanded={expanded}
          aria-controls="book-editor"
          disabled={submitting}
          onClick={() => expand(!expanded)}
        >
          {expanded ? "Thu gọn" : editingId ? "Tiếp tục sửa" : "＋ Thêm sách"}
        </button>
      </div>

      {/* Form thêm và sửa sách */}
      <p role="alert">{authors.error || publishers.error}</p>
      <form
        id="book-editor"
        hidden={!expanded}
        className="admin-product-form"
        onSubmit={handleSubmit}
      >
        <h2>
          {editingId !== null ? `Cập nhật sách #${editingId}` : "Thêm sách mới"}
        </h2>

        <fieldset
          className="admin-form-grid"
          disabled={
            loading ||
            submitting ||
            Boolean(listError) ||
            !authors.data ||
            !publishers.data
          }
        >
          <label className="admin-field-full">
            Tên sách
            <input
              type="text"
              value={form.name}
              minLength={2}
              maxLength={200}
              placeholder="Nhập tên sách"
              onChange={(e) => handleChange("name", e.target.value)}
              required
            />
          </label>

          <label>
            Giá bán (VNĐ)
            <input
              type="number"
              min="0"
              max="4294967295"
              step="1"
              value={form.price}
              onChange={(e) => handleChange("price", e.target.value)}
              required
            />
          </label>

          {!editingId && (
            <label>
              Số lượng tồn kho
              <input
                type="number"
                min="0"
                max="4294967295"
                step="1"
                value={form.stock}
                onChange={(e) => handleChange("stock", e.target.value)}
                required
              />
            </label>
          )}
          <label>
            ISBN
            <input
              value={form.isbn}
              onChange={(e) => handleChange("isbn", e.target.value)}
            />
          </label>
          <label>
            Năm xuất bản
            <input
              type="number"
              min="1"
              max="9999"
              value={form.year}
              onChange={(e) => handleChange("year", e.target.value)}
            />
          </label>
          <label>
            Nhà xuất bản
            <select
              value={form.publisher}
              onChange={(e) => handleChange("publisher", e.target.value)}
            >
              <option value="">Chưa rõ</option>
              {publishers.data?.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tác giả (Ctrl để chọn nhiều)
            <select
              multiple
              value={form.authors}
              onChange={(e) =>
                setForm({
                  ...form,
                  authors: Array.from(e.target.selectedOptions, (o) => o.value),
                })
              }
            >
              {authors.data?.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Hiển thị
            <select
              value={Number(form.active)}
              onChange={(e) =>
                setForm({ ...form, active: e.target.value === "1" })
              }
            >
              <option value="1">Đang bán</option>
              <option value="0">Ẩn</option>
            </select>
          </label>
          <label className="admin-field-full">
            Danh mục
            <select
              value={form.categoryId}
              onChange={(e) => handleChange("categoryId", e.target.value)}
              required
            >
              <option value="">-- Chọn danh mục --</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-field-full">
            Đường dẫn ảnh bìa
            <input
              type="text"
              value={form.image}
              maxLength={500}
              placeholder="/images/books/ten-sach.jpg"
              onChange={(e) => handleChange("image", e.target.value)}
            />
          </label>

          <label className="admin-field-full">
            Mô tả sách
            <textarea
              rows={5}
              maxLength={2000}
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Nhập mô tả sách"
            />
          </label>

          <div className="admin-actions admin-field-full">
            <button type="submit" className="btn admin-primary">
              {submitting
                ? "Đang xử lý..."
                : editingId !== null
                  ? "Lưu thay đổi"
                  : "Thêm sách"}
            </button>

            {editingId !== null && (
              <button type="button" className="btn" onClick={resetForm}>
                Hủy chỉnh sửa
              </button>
            )}
          </div>
        </fieldset>
      </form>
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
      <div className="rowwrap mc-bookbar">
        <input
          placeholder="Tìm sách, ISBN, tác giả…"
          aria-label="Tìm sách"
          value={q}
          onChange={(e) => {
            setListError("");
            setLoading(true);
            search(e.target.value);
            go(1);
          }}
        />
        <button
          disabled={page === 1}
          onClick={() => {
            setListError("");
            setLoading(true);
            go(page - 1);
          }}
        >
          Trước
        </button>
        {page}/{pages}
        <button
          disabled={page >= pages}
          onClick={() => {
            setListError("");
            setLoading(true);
            go(page + 1);
          }}
        >
          Sau
        </button>
      </div>

      {/* Danh sách sản phẩm */}
      <div className="admin-list-heading">
        <h2>Danh sách đầu sách</h2>
        <span>{products.length} sản phẩm</span>
      </div>

      {loading && <p className="status">Đang tải danh sách đầu sách...</p>}

      {!loading && listError && (
        <div className="admin-error" role="alert">
          <p>{listError}</p>

          <button type="button" className="btn" onClick={reload}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !listError && products.length === 0 && (
        <p className="empty">Chưa có sản phẩm nào.</p>
      )}

      {!loading && !listError && products.length > 0 && (
        <div className="cart-table-wrap">
          <table className="cart-table admin-products-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tên sách</th>
                <th>Danh mục</th>
                <th>Giá bán</th>
                <th>Tồn kho</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>#{product.id}</td>

                  <td>
                    <div className="mc-bookname">
                      <img
                        src={product.image || "/favicon.svg"}
                        alt=""
                        loading="lazy"
                      />
                      <strong>
                        {product.name}
                        {!product.active && " (Ẩn)"}
                      </strong>
                    </div>
                  </td>

                  <td>{product.category}</td>

                  <td>{formatPrice(product.price)}</td>

                  <td>
                    <span
                      className={
                        "mc-chip " + (product.stock ? "available" : "out")
                      }
                    >
                      {product.stock} cuốn
                    </span>
                  </td>

                  <td>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="btn"
                        disabled={submitting}
                        onClick={() => handleEdit(product)}
                      >
                        Sửa
                      </button>

                      <button
                        type="button"
                        className="btn admin-delete"
                        disabled={submitting || !product.active}
                        onClick={() => handleDelete(product)}
                      >
                        Ẩn
                      </button>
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
