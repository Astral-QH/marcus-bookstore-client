import type { Product } from "../data/products";

// Danh mục sách
export type Category = {
  id: number;
  name: string;
};

// Kiểu sắp xếp phía Backend
export type ProductSort =
  "newest" | "id_asc" | "price_asc" | "price_desc" | "stock_asc" | "sold";

// Tham số truy vấn sản phẩm
export type ProductQuery = {
  keyword?: string;
  categoryId?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
  rating?: number;
  authorId?: number;
  minPrice?: number;
  maxPrice?: number;
  minStock?: number;
  maxStock?: number;
};

// Kết quả phân trang
export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
};

// Dữ liệu tạo đơn hàng - sử dụng ở bước 4
export type OrderInput = {
  requestKey: string;
  expectedTotal: number;
  voucher: string;
  customerName: string;
  phone: string;
  address: string;
  items: {
    productId: number;
    expectedPrice: number;
    quantity: number;
  }[];
};

export type OrderStatus =
  "pending" | "confirmed" | "preparing" | "shipping" | "done" | "cancelled";

// Dữ liệu đơn hàng trả về từ Backend
export type Order = {
  subtotal: number | null;
  fee: number | null;
  discount: number | null;
  payment: "paid" | "unpaid" | "void" | null;
  voucher: string | null;
  cancelRequested: number;
  history: { status: OrderStatus; createdAt: string }[];
  id: number;
  userId: number | null;
  customerName: string;
  phone: string;
  address: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: {
    productId: number;
    name: string;
    quantity: number;
    unitPrice: number;
  }[];
};
