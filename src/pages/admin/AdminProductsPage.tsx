import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import type { Product } from "../../data/products";
import type { Category } from "../../types/api";

import {
  getAllProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/productService";

import type { ProductInput } from "../../services/productService";

import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

type ProductForm = {
  name: string;
  price: string;
  stock: string;
  categoryId: string;
  image: string;
  description: string;
};

const EMPTY: ProductForm = {
  name: "",
  price: "",
  stock: "0",
  categoryId: "",
  image: "",
  description: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState<ProductForm>(EMPTY);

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
      getAllProducts(controller.signal),
      getCategories(controller.signal),
    ])
      .then(([productData, categoryData]) => {
        if (!controller.signal.aborted) {
          setProducts(productData);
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
  }, [reloadKey]);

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
    setError("");
  };

  // Đưa dữ liệu sách cần sửa vào form
  const handleEdit = (product: Product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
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
      stock: Number(form.stock),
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

    const confirmed = window.confirm(`Bạn có chắc muốn xóa "${product.name}"?`);

    if (!confirmed) return;

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      await deleteProduct(product.id);

      if (editingId === product.id) {
        resetForm();
      }

      setMessage("Đã xóa sản phẩm.");
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container admin-products-page">
      <h1 className="section-title">Quản trị sản phẩm</h1>

      {/* Form thêm và sửa sách */}
      <form className="admin-product-form" onSubmit={handleSubmit}>
        <h2>
          {editingId !== null ? `Cập nhật sách #${editingId}` : "Thêm sách mới"}
        </h2>

        <fieldset
          className="admin-form-grid"
          disabled={loading || submitting || Boolean(listError)}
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
      </form>

      {/* Danh sách sản phẩm */}
      <div className="admin-list-heading">
        <h2>Danh sách sách</h2>
        <span>{products.length} sản phẩm</span>
      </div>

      {loading && <p className="status">Đang tải danh sách sách...</p>}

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
                <th>ID</th>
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
                  <td>{product.id}</td>

                  <td>{product.name}</td>

                  <td>{product.category}</td>

                  <td>{formatPrice(product.price)}</td>

                  <td>{product.stock}</td>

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
                        disabled={submitting}
                        onClick={() => handleDelete(product)}
                      >
                        Xóa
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
