"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types/wallet";

interface CartState {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  couponCode: string | null;
  addItem: (item: CartItem) => void;
  updateItem: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  setCoupon: (code: string | null) => void;
  syncWithServer: (items: CartItem[], subtotal: number, totalItems: number) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      totalItems: 0,
      subtotal: 0,
      couponCode: null,

      addItem: (item) => {
        const items = get().items;
        const existing = items.find((i) => i.id === item.id);
        if (existing) {
          set({
            items: items.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
            ),
          });
        } else {
          set({ items: [...items, item] });
        }
        const newItems = get().items;
        set({
          totalItems: newItems.reduce((sum, i) => sum + i.quantity, 0),
          subtotal: newItems.reduce((sum, i) => sum + i.total, 0),
        });
      },

      updateItem: (itemId, quantity) => {
        const items = get().items;
        if (quantity <= 0) {
          set({ items: items.filter((i) => i.id !== itemId) });
        } else {
          set({
            items: items.map((i) =>
              i.id === itemId
                ? { ...i, quantity, total: i.price * quantity }
                : i
            ),
          });
        }
        const newItems = get().items;
        set({
          totalItems: newItems.reduce((sum, i) => sum + i.quantity, 0),
          subtotal: newItems.reduce((sum, i) => sum + i.total, 0),
        });
      },

      removeItem: (itemId) => {
        const items = get().items.filter((i) => i.id !== itemId);
        set({
          items,
          totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
          subtotal: items.reduce((sum, i) => sum + i.total, 0),
        });
      },

      clearCart: () => set({ items: [], totalItems: 0, subtotal: 0, couponCode: null }),

      setCoupon: (code) => set({ couponCode: code }),

      syncWithServer: (items, subtotal, totalItems) =>
        set({ items, subtotal, totalItems }),
    }),
    {
      name: "gold-trading-cart",
    }
  )
);
