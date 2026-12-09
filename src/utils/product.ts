import type { Product } from "../data/products";

export type SortOrder = "asc" | "desc";

export type ProductFilter = {
  keyword?: string;
  category?: string;
  maxPrice?: number;
  sort?: SortOrder;
};

// Chuẩn hóa chuỗi để tìm kiếm tiếng Việt không dấu
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim()
    .replace(/\s+/g, " ");
}

// Lấy danh sách danh mục
export function getCategories(products: Product[]): string[] {
  return [...new Set(products.map((p) => p.category))];
}

// Lọc và sắp xếp sản phẩm
export function filterProducts(
  products: Product[],
  filter: ProductFilter = {},
): Product[] {
  const { keyword = "", category, maxPrice, sort } = filter;

  const kw = normalizeText(keyword);

  const result = products.filter((p) => {
    const matchKeyword = normalizeText(p.name).includes(kw);

    const matchCategory = !category || p.category === category;

    const matchPrice = maxPrice === undefined || p.price <= maxPrice;

    return matchKeyword && matchCategory && matchPrice;
  });

  if (sort === "asc") {
    return [...result].sort((a, b) => a.price - b.price);
  }

  if (sort === "desc") {
    return [...result].sort((a, b) => b.price - a.price);
  }

  return result;
}

// Bài 1: Tìm kiếm sản phẩm theo khoảng giá
export function searchByPriceRange(
  products: Product[],
  min: number,
  max: number,
): Product[] {
  return products.filter((p) => p.price >= min && p.price <= max);
}

// Bài 2: Thống kê số sản phẩm theo danh mục
export function groupByCategory(products: Product[]): Record<string, number> {
  return products.reduce<Record<string, number>>((result, product) => {
    result[product.category] = (result[product.category] ?? 0) + 1;

    return result;
  }, {});
}
