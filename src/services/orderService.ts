import { api } from "./api";

import type { Order, OrderInput, OrderStatus } from "../types/api";

// Kiểu dữ liệu tóm tắt đơn hàng
export type OrderSummary = {
  id: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
};

// 1. Tạo đơn hàng
export async function createOrder(input: OrderInput): Promise<Order> {
  const res = await api.post<Order>("/orders", input);

  return res.data;
}

// 2. Lấy chi tiết đơn hàng
export async function getOrderById(
  id: number,
  signal?: AbortSignal,
): Promise<Order> {
  const res = await api.get<Order>(`/orders/${id}`, {
    signal,
  });

  return res.data;
}

// 3. Lấy đơn hàng của tài khoản hiện tại
export async function getMyOrders(
  signal?: AbortSignal,
): Promise<OrderSummary[]> {
  const res = await api.get<OrderSummary[]>("/orders/my", {
    signal,
  });

  return res.data;
}
// Thông tin đơn hàng dành cho quản trị viên
export type AdminOrderSummary = OrderSummary & {
  cancelRequested: number;
  userId: number | null;
  customerName: string;
};

// 4. Lấy toàn bộ đơn hàng - Admin
export async function getAdminOrders(
  status?: OrderStatus,
  page = 1,
  signal?: AbortSignal,
): Promise<AdminOrderSummary[]> {
  const res = await api.get<AdminOrderSummary[]>("/orders", {
    params: { status, page },
    signal,
  });

  return res.data;
}

// 5. Cập nhật trạng thái đơn hàng - Admin
export async function updateOrderStatus(
  id: number,
  status: OrderStatus,
): Promise<Order> {
  const res = await api.patch<Order>(`/orders/${id}/status`, { status });

  return res.data;
}
