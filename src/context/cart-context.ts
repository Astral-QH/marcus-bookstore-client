import { createContext } from "react";

import type { Product } from "../data/products";
import type { CartItem } from "../utils/cart";

export type CartNotification = {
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
