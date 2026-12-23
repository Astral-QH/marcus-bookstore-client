import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router";

import { Suggestions, CoverSearch } from "./Reading";

import BookCarousel from "../components/BookCarousel";
import CategoryList from "../components/CategoryList";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";

import type { Product } from "../data/products";
import type { Category, ProductPage, ProductSort } from "../types/api";
import type { SortOrder } from "../utils/product";

import { useData } from "../hooks/useData";

import { getProducts, getCategories } from "../services/productService";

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
  const navigate = useNavigate();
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

  const collections = useData<{
    categories: Record<string, number>;
    cheap?: ProductPage;
    low?: ProductPage;
    skills?: ProductPage;
  }>(catalogueOnly ? "/catalog/collections?counts=1" : "/catalog/collections");
  const authors = useData<Category[]>("/catalog/authors");
  const rating = parsePositiveInt(searchParams.get("rating"));
  const authorId = parsePositiveInt(searchParams.get("authorId")),
    minPrice = parsePositiveInt(searchParams.get("minPrice")),
    maxPrice = parsePositiveInt(searchParams.get("maxPrice"));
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
    Boolean(rating || authorId || minPrice || maxPrice || rawSort) ||
    keyword.trim() !== "" ||
    categoryId !== undefined ||
    sort !== "" ||
    inStockOnly;

  const showCatalogue = catalogueOnly || isFiltering || page > 1;

  // Lấy dữ liệu tổng quan cho trang chủ
  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      catalogueOnly
        ? Promise.resolve([])
        : getProducts({ sort: "id_asc", limit: 18 }, controller.signal).then(
            (r) => r.items,
          ),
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
  }, [catalogueOnly]);

  // Ánh xạ kiểu sắp xếp sang Backend
  const apiSort: ProductSort =
    rawSort === "sold"
      ? "sold"
      : sort === "asc"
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
    rating,
    authorId,
    minPrice,
    maxPrice,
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

        rating,
        authorId,
        minPrice,
        maxPrice: isCheapCollection ? CHEAP_PRICE - 1 : maxPrice,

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
    rating,
    authorId,
    minPrice,
    maxPrice,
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

  const categoryCounts = collections.data?.categories ?? {};

  // Giữ nguyên các bộ sưu tập Marcus Bookstore
  const featuredProducts = products
    .filter((p) => p.stock > 0)
    .slice(0, FEATURED_LIMIT);

  const cheapProducts = collections.data?.cheap?.items ?? [],
    lowStockProducts = collections.data?.low?.items ?? [],
    lifeSkillsBooks = collections.data?.skills?.items ?? [];
  return (
    <>
      {!showCatalogue && (
        <>
          <BookCarousel products={products} />

          <CategoryList
            categories={categoryNames}
            categoryCounts={categoryCounts}

            onCategoryChange={(name) =>
              navigate(
                "/products?categoryId=" +
                  categories.find((c) => c.name === name)?.id,
              )
            }
          />
        </>
      )}
      {showCatalogue && (
        <section className="container filters">
          <div className="filter-title">
            <h1>Tủ sách</h1>
            <CoverSearch />
          </div>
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

          <div className="container rowwrap">
            <select
              aria-label="Điểm tối thiểu"
              value={rating ?? ""}
              onChange={(e) => updateParams({ rating: e.target.value })}
            >
              <option value="">Mọi đánh giá</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} ★ trở lên
                </option>
              ))}
            </select>
            <select
              aria-label="Tác giả"
              value={authorId ?? ""}
              onChange={(e) => updateParams({ authorId: e.target.value })}
            >
              <option value="">Mọi tác giả</option>
              {authors.data?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            {["minPrice", "maxPrice"].map((key, i) => (
              <input
                key={key}
                type="number"
                min="0"
                aria-label={i ? "Giá đến" : "Giá từ"}
                placeholder={i ? "Giá đến" : "Giá từ"}
                value={searchParams.get(key) ?? ""}
                onChange={(e) =>
                  updateParams({ [key]: e.target.value }, true, true)
                }
              />
            ))}
            <button
              aria-pressed={rawSort === "newest"}
              onClick={() => updateParams({ sort: "newest" })}
            >
              Mới nhất {rawSort === "newest" ? "✓" : ""}
            </button>
            <button
              aria-pressed={rawSort === "sold"}
              onClick={() =>
                updateParams({ sort: rawSort === "sold" ? "" : "sold" })
              }
            >
              Bán chạy {rawSort === "sold" ? "✓" : ""}
            </button>
            <button onClick={() => setSearchParams({})}>Bỏ lọc</button>
            <datalist id="suggest">
              {keyword &&
                data?.items
                  .slice(0, 6)
                  .map((b) => <option key={b.id} value={b.name} />)}
            </datalist>
          </div>
        </section>
      )}
      {collections.error && <p role="alert">{collections.error}</p>}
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
            viewAllLabel={`Xem tất cả ${collections.data?.cheap?.total ?? 0} cuốn`}
          />

          <Suggestions />
          <ProductList title="Sách kỹ năng sống" items={lifeSkillsBooks} />

          <ProductList
            title="Sách sắp hết hàng"
            items={lowStockProducts.slice(0, LOW_STOCK_LIMIT)}
            viewAllTo="/products?collection=low-stock"
            viewAllLabel={`Xem tất cả ${collections.data?.low?.total ?? 0} cuốn`}
          />
        </>
      )}
    </>
  );
}
