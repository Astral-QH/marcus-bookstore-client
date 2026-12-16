
import { api } from "./api";

import type { Product } from "../data/products";

import type {
  Category,
  ProductQuery,
  ProductPage,
} from "../types/api";

// 1. Lấy danh sách sách có phân trang
export async function getProducts(
  query: ProductQuery = {},
  signal?: AbortSignal,
): Promise<ProductPage> {
  const res = await api.get<ProductPage>("/products", {
    params: query,
    signal,
  });

  return res.data;
}

// 2. Lấy toàn bộ danh mục
export async function getCategories(
  signal?: AbortSignal,
): Promise<Category[]> {
  const res = await api.get<Category[]>("/categories", {
    signal,
  });

  return res.data;
}

// 3. Lấy chi tiết sách theo ID
export async function getProductById(
  id: number,
  signal?: AbortSignal,
): Promise<Product> {
  const res = await api.get<Product>(`/products/${id}`, {
    signal,
  });

  return res.data;
}

// 4. Lấy toàn bộ sách từ các trang API
export async function getAllProducts(
  signal?: AbortSignal,
): Promise<Product[]> {
  const first = await getProducts(
    {
      page: 1,
      limit: 50,
      sort: "id_asc",
    },
    signal,
  );

  const products = [...first.items];

  for (let page = 2; page <= first.totalPages; page++) {
    const result = await getProducts(
      {
        page,
        limit: 50,
        sort: "id_asc",
      },
      signal,
    );

    products.push(...result.items);
  }

  return products;
}
