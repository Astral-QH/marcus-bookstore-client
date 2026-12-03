import type { Product } from "../data/products";

const DATA_URL = "/data/products.json";

// Lấy toàn bộ danh sách sách
export async function getProducts(): Promise<Product[]> {
  const res = await fetch(DATA_URL);

  if (!res.ok) {
    throw new Error(`Không tải được danh sách sách (mã lỗi ${res.status})`);
  }

  return res.json();
}

// Tìm sách theo ID
export async function getProductById(id: number): Promise<Product | undefined> {
  const products = await getProducts();

  return products.find((p) => p.id === id);
}
