import { useRef, useState } from "react";
import { Link } from "react-router";

import ProductCard from "./ProductCard";
import Pagination from "./Pagination";
import type { Product } from "../data/products";

type Props = {
  title: string;
  items: Product[];
  viewAllTo?: string;
  viewAllLabel?: string;
  pageSize?: number;
};

export default function ProductList({
  title,
  items,
  viewAllTo,
  viewAllLabel = "Xem tất cả sách",
  pageSize,
}: Props) {
  const [page, setPage] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);

  // Tính số trang
  const totalPages = pageSize
    ? Math.max(1, Math.ceil(items.length / pageSize))
    : 1;

  // Đảm bảo trang hiện tại không vượt giới hạn
  const currentPage = Math.min(page, totalPages);

  // Xác định vị trí bắt đầu và kết thúc
  const startIndex = pageSize ? (currentPage - 1) * pageSize : 0;

  const endIndex = pageSize
    ? Math.min(startIndex + pageSize, items.length)
    : items.length;

  // Chỉ lấy sản phẩm thuộc trang hiện tại
  const displayedItems = items.slice(startIndex, endIndex);

  // Chuyển trang và cuộn về đầu danh sách
  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) {
      return;
    }

    setPage(nextPage);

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
          {title} <small>({items.length})</small>
        </h2>

        {viewAllTo && (
          <Link to={viewAllTo} className="view-all-link">
            {viewAllLabel}
            <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>

      {items.length === 0 ? (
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
                Hiển thị {startIndex + 1}–{endIndex} / {items.length} sản phẩm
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
