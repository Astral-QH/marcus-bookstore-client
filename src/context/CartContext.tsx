import { createContext, useEffect, useState } from "react";

import type { ReactNode } from "react";
import type { Product } from "../data/products";
import type { CartItem } from "../utils/cart";

import {
  addToCart,
  calcTotal,
  countItems,
  removeFromCart,
  updateQuantity,
} from "../utils/cart";

type CartNotification = {
  id: number;
  product: Product;
  quantity: number;
};

export type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;

  notification: CartNotification | null;
  dismissNotification: () => void;

  add: (product: Product, quantity?: number) => void;
  changeQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

export const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "marcus-bookstore-cart";

function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const data = JSON.parse(saved);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  const [notification, setNotification] = useState<CartNotification | null>(
    null,
  );

  // Lưu giỏ hàng
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Không thể lưu giỏ sách:", error);
    }
  }, [items]);

  // Tự đóng thông báo sau 3 giây
  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification(null);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [notification]);

  const value: CartContextValue = {
    items,
    count: countItems(items),
    total: calcTotal(items),

    notification,

    dismissNotification: () => setNotification(null),

    // Thêm sách và hiển thị thông báo
    add: (product, quantity = 1) => {
      if (!Number.isInteger(quantity) || quantity < 1) {
        return;
      }

      const currentQuantity =
        items.find((item) => item.product.id === product.id)?.quantity ?? 0;

      const availableStock = product.stock - currentQuantity;

      const addedQuantity = Math.min(quantity, availableStock);

      if (addedQuantity <= 0) return;

      setItems((prev) => addToCart(prev, product, addedQuantity));

      setNotification({
        id: Date.now(),
        product,
        quantity: addedQuantity,
      });
    },

    changeQuantity: (id, quantity) => {
      if (!Number.isInteger(quantity)) return;

      setItems((prev) => updateQuantity(prev, id, quantity));
    },

    remove: (id) => {
      setItems((prev) => removeFromCart(prev, id));
    },

    clear: () => {
      setItems([]);
      setNotification(null);
    },
  };

  return <CartContext value={value}>{children}</CartContext>;
}
