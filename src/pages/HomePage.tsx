import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import Banner from "../components/Banner";
import BookCarousel from "../components/BookCarousel";
import CategoryList from "../components/CategoryList";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";

import type { Product } from "../data/products";
import type { Category, ProductPage, ProductSort } from "../types/api";
import type { SortOrder } from "../utils/product";

import { groupByCategory } from "../utils/product";
import {
  getProducts,
  getCategories,
  getAllProducts,
} from "../services/productService";
import { getErrorMessage } from "../services/api";
import { useDebounce } from "../hooks/useDebounce";

type Props = {
  catalogueOnly?: boolean;
};

const FEATURED_LIMIT = 6;
const PAGE_SIZE = 12;
const CHEAP_LIMIT = 6;
const CHEAP_PRICE = 100000;
const LOW_STOCK_LIMIT = 4;
const LOW_STOCK_THRESHOLD = 5;

export default function HomePage({ catalogueOnly = false }: Props) {
  const [searchParams] = useSearchParams();

  const collection = catalogueOnly ? searchParams.get("collection") : null;

  const isCheapCollection = collection === "under-100k";
  const isLowStockCollection = collection === "low-stock";
  const hasCollection = isCheapCollection || isLowStockCollection;

  // Dữ liệu tổng quan dành cho các bộ sưu tập
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [initialError, setInitialError] = useState("");

  // Dữ liệu danh sách phân trang từ Backend
  const [data, setData] = useState<ProductPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bộ lọc
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);

  const debouncedKeyword = useDebounce(keyword, 400);

  const isFiltering =
    keyword.trim() !== "" || category !== "" || sort !== "" || inStockOnly;

  const showCatalogue = catalogueOnly || isFiltering;

  // Lấy dữ liệu cho banner, carousel và danh mục
  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      getAllProducts(controller.signal),
      getCategories(controller.signal),
    ])
      .then(([books, categoryData]) => {
        if (controller.signal.aborted) return;

        setProducts(books);
        setCategories(categoryData);
        setInitialError("");
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setInitialError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setInitialLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  // Ánh xạ bộ lọc hiện tại sang tham số Backend
  const categoryId = categories.find((item) => item.name === category)?.id;

  const apiSort: ProductSort =
    sort === "asc"
      ? "price_asc"
      : sort === "desc"
        ? "price_desc"
        : isCheapCollection
          ? "price_asc"
          : isLowStockCollection
            ? "stock_asc"
            : "newest";

  // Quay về trang đầu khi đổi bộ sưu tập
  useEffect(() => {
    setPage(1);
  }, [collection, catalogueOnly]);

  // Backend thực hiện tìm kiếm, lọc, sắp xếp, phân trang
  useEffect(() => {
    if (
      initialLoading ||
      initialError ||
      !showCatalogue ||
      keyword !== debouncedKeyword
    ) {
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setError("");

    getProducts(
      {
        keyword: debouncedKeyword.trim() || undefined,
        categoryId,
        sort: apiSort,
        page,
        limit: PAGE_SIZE,
        maxPrice: isCheapCollection ? CHEAP_PRICE - 1 : undefined,
        minStock: inStockOnly || isLowStockCollection ? 1 : undefined,
        maxStock: isLowStockCollection ? LOW_STOCK_THRESHOLD : undefined,
      },
      controller.signal,
    )
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(err));
          setData(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [
    initialLoading,
    initialError,
    showCatalogue,
    keyword,
    debouncedKeyword,
    categoryId,
    apiSort,
    page,
    inStockOnly,
    isCheapCollection,
    isLowStockCollection,
  ]);

  // Đổi bộ lọc thì quay về trang 1
  const changeFilter = (fn: () => void) => {
    fn();
    setPage(1);
    setLoading(true);
  };

  if (initialLoading) {
    return <p className="container status">Đang tải danh sách sách...</p>;
  }

  if (initialError) {
    return <p className="container status error">{initialError}</p>;
  }

  const categoryNames = categories.map((item) => item.name);

  const categoryCounts = groupByCategory(products);

  // Các bộ sưu tập riêng của Marcus Bookstore
  const featuredProducts = products
    .filter((p) => p.stock > 0)
    .slice(0, FEATURED_LIMIT);

  const cheapProducts = products
    .filter((p) => p.price < CHEAP_PRICE)
    .sort((a, b) => a.price - b.price || a.id - b.id);

  const lowStockProducts = products
    .filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.stock - b.stock || a.id - b.id);

  const lifeSkillsBooks = products.filter((p) => p.category === "Kỹ năng sống");

  return (
    <>
      {!catalogueOnly && <Banner />}

      {!catalogueOnly && <BookCarousel products={products} />}

      <CategoryList
        categories={categoryNames}
        categoryCounts={categoryCounts}
        selectedCategory={category}
        onCategoryChange={(value) => changeFilter(() => setCategory(value))}
      />

      <SearchBar
        keyword={keyword}
        category={category}
        sort={sort}
        categories={categoryNames}
        inStockOnly={inStockOnly}
        onKeywordChange={(value) => changeFilter(() => setKeyword(value))}
        onCategoryChange={(value) => changeFilter(() => setCategory(value))}
        onSortChange={(value) => changeFilter(() => setSort(value))}
        onInStockChange={(value) => changeFilter(() => setInStockOnly(value))}
      />

      {showCatalogue ? (
        <ProductList
          title={
            isCheapCollection
              ? "Sách giá dưới 100.000 đ"
              : isLowStockCollection
                ? "Sách sắp hết hàng"
                : isFiltering
                  ? "Kết quả tìm kiếm"
                  : "Tất cả sách"
          }
          items={data?.items ?? []}
          pageSize={PAGE_SIZE}
          loading={loading || keyword !== debouncedKeyword}
          error={error}
          serverPagination={{
            page: data?.page ?? page,
            total: data?.total ?? 0,
            totalPages: data?.totalPages ?? 1,
            onPageChange: setPage,
          }}
          viewAllTo={hasCollection ? "/products" : undefined}
          viewAllLabel={
            isCheapCollection ? "Bỏ giới hạn giá" : "Xem tất cả sách"
          }
        />
      ) : (
        <>
          <ProductList
            title="Sách nổi bật"
            items={featuredProducts}
            viewAllTo="/products"
          />

          <ProductList
            title="Sách giá dưới 100.000 đ"
            items={cheapProducts.slice(0, CHEAP_LIMIT)}
            viewAllTo="/products?collection=under-100k"
            viewAllLabel={`Xem tất cả ${cheapProducts.length} cuốn`}
          />

          <ProductList title="Sách kỹ năng sống" items={lifeSkillsBooks} />

          <ProductList
            title="Sách sắp hết hàng"
            items={lowStockProducts.slice(0, LOW_STOCK_LIMIT)}
            viewAllTo="/products?collection=low-stock"
            viewAllLabel={`Xem tất cả ${lowStockProducts.length} cuốn`}
          />
        </>
      )}
    </>
  );
}
