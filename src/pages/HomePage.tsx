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

type CatalogueResult = {
  key: string;
  data: ProductPage | null;
  error: string;
};

const FEATURED_LIMIT = 6;
const PAGE_SIZE = 12;
const CHEAP_LIMIT = 6;
const CHEAP_PRICE = 100000;
const LOW_STOCK_LIMIT = 4;
const LOW_STOCK_THRESHOLD = 5;

// Kiểm tra tham số số nguyên dương trên URL
function parsePositiveInt(value: string | null) {
  if (!value || !/^\d+$/.test(value)) {
    return undefined;
  }

  const number = Number(value);

  return Number.isSafeInteger(number) && number > 0 && number <= 2147483647
    ? number
    : undefined;
}

export default function HomePage({ catalogueOnly = false }: Props) {
  const [searchParams, setSearchParams] = useSearchParams();

  const collection = catalogueOnly ? searchParams.get("collection") : null;

  const isCheapCollection = collection === "under-100k";

  const isLowStockCollection = collection === "low-stock";

  const hasCollection = isCheapCollection || isLowStockCollection;

  // Dữ liệu tổng quan
  const [products, setProducts] = useState<Product[]>([]);

  const [categories, setCategories] = useState<Category[]>([]);

  const [initialLoading, setInitialLoading] = useState(true);

  const [initialError, setInitialError] = useState("");

  // Kết quả truy vấn danh sách sách
  const [result, setResult] = useState<CatalogueResult | null>(null);

  // ========================================
  // BTVN 1 - Đọc bộ lọc trực tiếp từ URL
  // ========================================

  const keyword = searchParams.get("keyword") ?? "";

  const categoryId = parsePositiveInt(searchParams.get("categoryId"));

  const category = categories.find((c) => c.id === categoryId)?.name ?? "";

  const rawSort = searchParams.get("sort");

  const sort: SortOrder | "" =
    rawSort === "price_asc" ? "asc" : rawSort === "price_desc" ? "desc" : "";

  const inStockOnly = searchParams.get("inStock") === "1";

  const page = parsePositiveInt(searchParams.get("page")) ?? 1;

  const debouncedKeyword = useDebounce(keyword, 400);

  // Cập nhật tham số và bảo toàn bộ lọc khác
  const updateParams = (
    changes: Record<string, string | undefined>,
    resetPage = true,
    replace = false,
  ) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        if (resetPage) {
          next.delete("page");
        }

        for (const [key, value] of Object.entries(changes)) {
          if (value === undefined || value === "") {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        }

        return next;
      },
      { replace },
    );
  };

  // Cập nhật từ khóa tìm kiếm
  const setKeyword = (value: string) => {
    updateParams({ keyword: value || undefined }, true, true);
  };

  // Cập nhật danh mục
  const setCategory = (value: string) => {
    const selected = categories.find((c) => c.name === value);

    updateParams({
      categoryId: selected ? String(selected.id) : undefined,
    });
  };

  // Cập nhật kiểu sắp xếp
  const setSort = (value: SortOrder | "") => {
    updateParams({
      sort:
        value === "asc"
          ? "price_asc"
          : value === "desc"
            ? "price_desc"
            : undefined,
    });
  };

  // Cập nhật bộ lọc tồn kho
  const setInStockOnly = (value: boolean) => {
    updateParams({
      inStock: value ? "1" : undefined,
    });
  };

  // Chuyển trang, giữ nguyên bộ lọc
  const setPage = (value: number) => {
    updateParams(
      {
        page: value > 1 ? String(value) : undefined,
      },
      false,
    );
  };

  const isFiltering =
    keyword.trim() !== "" ||
    categoryId !== undefined ||
    sort !== "" ||
    inStockOnly;

  const showCatalogue = catalogueOnly || isFiltering || page > 1;

  // Lấy dữ liệu tổng quan cho trang chủ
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

  // Ánh xạ kiểu sắp xếp sang Backend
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

  // Khóa nhận diện truy vấn hiện tại
  const requestKey = JSON.stringify([
    debouncedKeyword.trim(),
    categoryId,
    apiSort,
    page,
    inStockOnly,
    isCheapCollection,
    isLowStockCollection,
  ]);

  // Xác định trạng thái tải từ kết quả truy vấn
  const loading = keyword !== debouncedKeyword || result?.key !== requestKey;

  const data = loading ? null : (result?.data ?? null);

  const error = loading ? "" : (result?.error ?? "");

  // Backend xử lý lọc, tìm kiếm và phân trang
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
      .then((response) => {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data: response,
            error: "",
          });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data: null,
            error: getErrorMessage(err),
          });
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
    requestKey,
  ]);

  // Xử lý số trang vượt quá tổng số trang
  useEffect(() => {
    if (!showCatalogue || !data || page <= data.totalPages) {
      return;
    }

    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        if (data.totalPages <= 1) {
          next.delete("page");
        } else {
          next.set("page", String(data.totalPages));
        }

        return next;
      },
      { replace: true },
    );
  }, [data, page, showCatalogue, setSearchParams]);

  if (initialLoading) {
    return <p className="container status">Đang tải danh sách sách...</p>;
  }

  if (initialError) {
    return <p className="container status error">{initialError}</p>;
  }

  const categoryNames = categories.map((item) => item.name);

  const categoryCounts = groupByCategory(products);

  // Giữ nguyên các bộ sưu tập Marcus Bookstore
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
        onCategoryChange={setCategory}
      />

      <SearchBar
        keyword={keyword}
        category={category}
        sort={sort}
        categories={categoryNames}
        inStockOnly={inStockOnly}
        onKeywordChange={setKeyword}
        onCategoryChange={setCategory}
        onSortChange={setSort}
        onInStockChange={setInStockOnly}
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
          loading={loading}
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
