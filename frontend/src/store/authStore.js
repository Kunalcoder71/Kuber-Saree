import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authAPI } from "../api/services";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const { data } = await authAPI.login(credentials);
          set({ user: data.data.user, isAuthenticated: true, isLoading: false });
          return data.data.user;
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      logout: async () => {
        try {
          await authAPI.logout();
        } catch (_) {}
        set({ user: null, isAuthenticated: false });
      },

      refreshUser: async () => {
        try {
          const { data } = await authAPI.getMe();
          set({ user: data.data, isAuthenticated: true });
        } catch (_) {
          set({ user: null, isAuthenticated: false });
        }
      },

      isAdmin: () => get().user?.role === "admin",
    }),
    { name: "kuber-auth", partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }) }
  )
);
