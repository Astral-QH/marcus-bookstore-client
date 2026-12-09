import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import Banner from "../components/Banner";
import CategoryList from "../components/CategoryList";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";

import type { Product } from "../data/products";
import type { SortOrder } from "../utils/product";

import {
  filterProducts,
  getCategories,
  groupByCategory,
} from "../utils/product";

import { getProducts } from "../services/productService";

type Props = {
  catalogueOnly?: boolean;
};
const FEATURED_LIMIT = 6;
const PAGE_SIZE = 12;

// Bộ sưu tập sách giá thấp
const CHEAP_LIMIT = 6;
const CHEAP_PRICE = 100000;

export default function HomePage({ catalogueOnly = false }: Props) {
  const [searchParams] = useSearchParams();

  // Xác định bộ sưu tập đang xem
  const collection = catalogueOnly ? searchParams.get("collection") : null;

  const isCheapCollection = collection === "under-100k";
  // State dữ liệu
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State bộ lọc từ Lab 3
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);

  // Tải dữ liệu khi trang được hiển thị
  useEffect(() => {
    let cancelled = false;

    getProducts()
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Trạng thái đang tải
  if (loading) {
    return <p className="container status">Đang tải danh sách sách...</p>;
  }

  // Trạng thái lỗi
  if (error) {
    return <p className="container status error">{error}</p>;
  }

  const categories = getCategories(products);
  const categoryCounts = groupByCategory(products);

  const visibleProducts = filterProducts(products, {
    keyword,
    category: category || undefined,

    maxPrice: isCheapCollection ? CHEAP_PRICE - 1 : undefined,

    sort: sort || (isCheapCollection ? "asc" : undefined),
  }).filter((p) => !inStockOnly || p.stock > 0);

  const isFiltering =
    keyword.trim() !== "" || category !== "" || sort !== "" || inStockOnly;

  const featuredProducts = products
    .filter((p) => p.stock > 0)
    .slice(0, FEATURED_LIMIT);

  // Toàn bộ sách dưới 100.000 đ
  const cheapProducts = filterProducts(products, {
    maxPrice: CHEAP_PRICE - 1,
    sort: "asc",
  });

  // Sách giá thấp hiển thị tại trang chủ
  const featuredCheapProducts = cheapProducts.slice(0, CHEAP_LIMIT);

  const lifeSkillsBooks = filterProducts(products, {
    category: "Kỹ năng sống",
  });

  const lowStockProducts = products.filter((p) => p.stock >= 1 && p.stock <= 5);

  return (
    <>
      {!catalogueOnly && <Banner />}

      <CategoryList
        categories={categories}
        categoryCounts={categoryCounts}
        selectedCategory={category}
        onCategoryChange={setCategory}
      />

      <SearchBar
        keyword={keyword}
        category={category}
        sort={sort}
        categories={categories}
        inStockOnly={inStockOnly}
        onKeywordChange={setKeyword}
        onCategoryChange={setCategory}
        onSortChange={setSort}
        onInStockChange={setInStockOnly}
      />

      {isFiltering || catalogueOnly ? (
        <ProductList
          key={JSON.stringify([
            catalogueOnly,
            collection,
            keyword,
            category,
            sort,
            inStockOnly,
          ])}
          title={
            isCheapCollection
              ? "Sách giá dưới 100.000 đ"
              : isFiltering
                ? "Kết quả tìm kiếm"
                : "Tất cả sách"
          }
          items={visibleProducts}
          pageSize={PAGE_SIZE}
          viewAllTo={isCheapCollection ? "/products" : undefined}
          viewAllLabel="Bỏ giới hạn giá"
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
            items={featuredCheapProducts}
            viewAllTo="/products?collection=under-100k"
            viewAllLabel={`Xem tất cả ${cheapProducts.length} cuốn`}
          />

          <ProductList title="Sách kỹ năng sống" items={lifeSkillsBooks} />

          <ProductList title="Sách sắp hết hàng" items={lowStockProducts} />
        </>
      )}
    </>
  );
}
