import { api } from "./api";

import type { Product } from "../data/products";

import type { Category, ProductQuery, ProductPage } from "../types/api";

// Dữ liệu thêm và cập nhật sách
export type ProductInput = {
  name: string;
  price: number;
  stock: number;
  categoryId: number;
  image: string;
  description: string;
};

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
export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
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
export async function getAllProducts(signal?: AbortSignal): Promise<Product[]> {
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

// =====================================
// API QUẢN TRỊ SẢN PHẨM - ADMIN
// =====================================

// 5. Thêm sách
export async function createProduct(input: ProductInput): Promise<Product> {
  const res = await api.post<Product>("/products", input);

  return res.data;
}

// 6. Cập nhật thông tin sách
export async function updateProduct(
  id: number,
  input: Partial<ProductInput>,
): Promise<Product> {
  const res = await api.put<Product>(`/products/${id}`, input);

  return res.data;
}

// 7. Cập nhật tồn kho
export async function updateProductStock(
  id: number,
  stock: number,
): Promise<Product> {
  const res = await api.patch<Product>(`/products/${id}/stock`, {
    stock,
  });

  return res.data;
}

// 8. Xóa sách
export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/products/${id}`);
}
