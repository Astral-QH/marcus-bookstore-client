import { useEffect, useState } from "react";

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

export default function HomePage({ catalogueOnly = false }: Props) {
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
    sort: sort || undefined,
  }).filter((p) => !inStockOnly || p.stock > 0);

  const isFiltering =
    keyword.trim() !== "" || category !== "" || sort !== "" || inStockOnly;

  const featuredProducts = products
    .filter((p) => p.stock > 0)
    .slice(0, FEATURED_LIMIT);

  const cheapProducts = filterProducts(products, {
    maxPrice: 100000,
    sort: "asc",
  });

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
            keyword,
            category,
            sort,
            inStockOnly,
          ])}
          title={isFiltering ? "Kết quả tìm kiếm" : "Tất cả sách"}
          items={visibleProducts}
          pageSize={PAGE_SIZE}
        />
      ) : (
        <>
          <ProductList
            title="Sách nổi bật"
            items={featuredProducts}
            viewAllTo="/products"
          />

          <ProductList title="Sách giá dưới 100.000 đ" items={cheapProducts} />

          <ProductList title="Sách kỹ năng sống" items={lifeSkillsBooks} />

          <ProductList title="Sách sắp hết hàng" items={lowStockProducts} />
        </>
      )}
    </>
  );
}
