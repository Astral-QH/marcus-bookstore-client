import { useRef, useState } from "react";
import { Link } from "react-router";

import ProductCard from "./ProductCard";
import Pagination from "./Pagination";

import type { Product } from "../data/products";

type ServerPagination = {
  page: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

type Props = {
  title: string;
  items: Product[];
  viewAllTo?: string;
  viewAllLabel?: string;
  pageSize?: number;
  serverPagination?: ServerPagination;
  loading?: boolean;
  error?: string;
};

export default function ProductList({
  title,
  items,
  viewAllTo,
  viewAllLabel = "Xem tất cả sách",
  pageSize,
  serverPagination,
  loading = false,
  error = "",
}: Props) {
  const [page, setPage] = useState(1);

  const sectionRef = useRef<HTMLElement>(null);

  const total = serverPagination?.total ?? items.length;

  const totalPages = serverPagination
    ? serverPagination.totalPages
    : pageSize
      ? Math.max(1, Math.ceil(items.length / pageSize))
      : 1;

  const currentPage = serverPagination
    ? serverPagination.page
    : Math.min(page, totalPages);

  const startIndex = pageSize ? (currentPage - 1) * pageSize : 0;

  const endIndex = serverPagination
    ? startIndex + items.length
    : pageSize
      ? Math.min(startIndex + pageSize, items.length)
      : items.length;

  // Không chia trang lần nữa nếu Backend đã phân trang
  const displayedItems = serverPagination
    ? items
    : items.slice(startIndex, endIndex);

  const handlePageChange = (nextPage: number) => {
    if (
      loading ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === currentPage
    ) {
      return;
    }

    if (serverPagination) {
      serverPagination.onPageChange(nextPage);
    } else {
      setPage(nextPage);
    }

    // Giữ nguyên hành vi cuộn của giao diện cũ
    const section = sectionRef.current;

    if (!section) return;

    const headerHeight =
      document.querySelector(".header")?.getBoundingClientRect().height ?? 0;

    const searchHeight =
      document.querySelector(".search-bar")?.getBoundingClientRect().height ??
      0;

    const top =
      section.getBoundingClientRect().top +
      window.scrollY -
      headerHeight -
      searchHeight -
      16;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: "auto",
    });
  };

  return (
    <section className="container" ref={sectionRef}>
      <div className="product-list-heading">
        <h2 className="section-title">
          {title} <small>({total})</small>
        </h2>

        {viewAllTo && (
          <Link to={viewAllTo} className="view-all-link">
            {viewAllLabel}
            <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>

      {loading ? (
        <p className="status">Đang tải danh sách sách...</p>
      ) : error ? (
        <p className="status error">{error}</p>
      ) : items.length === 0 ? (
        <p className="empty">Không tìm thấy sản phẩm phù hợp.</p>
      ) : (
        <>
          <div className="product-grid">
            {displayedItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {pageSize && (
            <div className="pagination-footer">
              <p className="pagination-info" aria-live="polite">
                Hiển thị {startIndex + 1}–{endIndex}
                {" / "}
                {total} sản phẩm
              </p>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />

              {totalPages > 1 && (
                <p className="pagination-page">
                  Trang {currentPage} / {totalPages}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
