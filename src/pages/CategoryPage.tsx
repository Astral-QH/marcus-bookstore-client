import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import ProductList from "../components/ProductList";

import type { Category, ProductPage } from "../types/api";

import { getCategories, getProducts } from "../services/productService";

import { getErrorMessage } from "../services/api";

const PAGE_SIZE = 12;

export default function CategoryPage() {
  const { name } = useParams();

  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lấy danh mục trực tiếp từ Backend
  useEffect(() => {
    const controller = new AbortController();

    getCategories(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setCategories(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (loading) {
    return <p className="container status">Đang tải danh mục sách...</p>;
  }

  if (error) {
    return (
      <div className="container status error">
        <p>{error}</p>

        <Link to="/products">← Xem tất cả sách</Link>
      </div>
    );
  }

  const selectedCategory = categories.find(
    (category) => category.name === name,
  );

  if (!selectedCategory) {
    return (
      <div className="container status">
        <h2>Không tìm thấy danh mục.</h2>

        <Link to="/products">← Xem tất cả sách</Link>
      </div>
    );
  }

  return (
    <>
      <section className="container category-page">
        <div className="breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link to="/products">Sách</Link>
          <span>/</span>
          <span>{selectedCategory.name}</span>
        </div>

        <div className="category-navigation">
          <Link to="/products" className="category-link">
            Tất cả sách
          </Link>

          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/category/${encodeURIComponent(category.name)}`}
              className={
                category.id === selectedCategory.id
                  ? "category-link active"
                  : "category-link"
              }
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      <CategoryProducts key={selectedCategory.id} category={selectedCategory} />
    </>
  );
}

// Danh sách sách theo từng danh mục
function CategoryProducts({ category }: { category: Category }) {
  const [page, setPage] = useState(1);

  const [result, setResult] = useState<{
    page: number;
    data: ProductPage | null;
    error: string;
  } | null>(null);

  const loading = result?.page !== page;

  const data = loading ? null : (result?.data ?? null);

  const error = loading ? "" : (result?.error ?? "");

  // Backend thực hiện lọc và phân trang
  useEffect(() => {
    const controller = new AbortController();

    getProducts(
      {
        categoryId: category.id,
        page,
        limit: PAGE_SIZE,
        sort: "newest",
      },
      controller.signal,
    )
      .then((response) => {
        if (!controller.signal.aborted) {
          setResult({
            page,
            data: response,
            error: "",
          });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setResult({
            page,
            data: null,
            error: getErrorMessage(err),
          });
        }
      });

    return () => controller.abort();
  }, [category.id, page]);

  return (
    <ProductList
      title={category.name}
      items={data?.items ?? []}
      pageSize={PAGE_SIZE}
      loading={loading}
      error={error}
      serverPagination={{
        page: data?.page ?? page,
        total: data?.total ?? 0,
        totalPages: data?.totalPages ?? 1,
        onPageChange: setPage,
      }}
    />
  );
}
