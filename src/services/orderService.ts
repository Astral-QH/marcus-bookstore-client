import { api } from "./api";
import type { Order, OrderInput } from "../types/api";

// Tạo đơn hàng
export async function createOrder(input: OrderInput): Promise<Order> {
  const res = await api.post<Order>("/orders", input);

  return res.data;
}

// Lấy chi tiết đơn hàng
export async function getOrderById(
  id: number,
  signal?: AbortSignal,
): Promise<Order> {
  const res = await api.get<Order>(`/orders/${id}`, {
    signal,
  });

  return res.data;
}
