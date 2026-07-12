"use client";

import { create } from "zustand";
import type { Product } from "@/types/product";

interface CompareState {
  products: Product[];
  add: (product: Product) => void;
  remove: (productId: string) => void;
  clear: () => void;
  isComparing: (productId: string) => boolean;
  canAdd: () => boolean;
}

const MAX_COMPARE = 4;

export const useCompareStore = create<CompareState>()((set, get) => ({
  products: [],

  add: (product) => {
    const products = get().products;
    if (products.length >= MAX_COMPARE) return;
    if (products.find((p) => p.id === product.id)) return;
    set({ products: [...products, product] });
  },

  remove: (productId) => {
    set({ products: get().products.filter((p) => p.id !== productId) });
  },

  clear: () => set({ products: [] }),

  isComparing: (productId) => get().products.some((p) => p.id === productId),

  canAdd: () => get().products.length < MAX_COMPARE,
}));
