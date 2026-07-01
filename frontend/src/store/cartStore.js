import { create } from "zustand";
import { cartAPI } from "../api/services";

export const useCartStore = create((set, get) => ({
  cart: null,
  pricing: null,
  couponCode: null,
  isLoading: false,

  fetchCart: async () => {
    try {
      const { data } = await cartAPI.get();
      set({ cart: data.data.cart, pricing: data.data.pricing, couponCode: data.data.couponCode });
    } catch (_) {}
  },

  addItem: async (productId, quantity = 1) => {
    const { data } = await cartAPI.addItem(productId, quantity);
    set({ cart: data.data.cart, pricing: data.data.pricing, couponCode: data.data.couponCode });
  },

  updateItem: async (productId, quantity) => {
    const { data } = await cartAPI.updateItem(productId, quantity);
    set({ cart: data.data.cart, pricing: data.data.pricing, couponCode: data.data.couponCode });
  },

  removeItem: async (productId) => {
    const { data } = await cartAPI.removeItem(productId);
    set({ cart: data.data.cart, pricing: data.data.pricing, couponCode: data.data.couponCode });
  },

  clearCart: async () => {
    await cartAPI.clear();
    set({ cart: null, pricing: null, couponCode: null });
  },

  applyCoupon: async (code) => {
    const { data } = await cartAPI.applyCoupon(code);
    set({ cart: data.data.cart, pricing: data.data.pricing, couponCode: data.data.couponCode });
  },

  removeCoupon: async () => {
    const { data } = await cartAPI.removeCoupon();
    set({ cart: data.data.cart, pricing: data.data.pricing, couponCode: data.data.couponCode });
  },

  itemCount: () => get().cart?.items?.length || 0,

  reset: () => set({ cart: null, pricing: null, couponCode: null }),
}));
