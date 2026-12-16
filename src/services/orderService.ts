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
