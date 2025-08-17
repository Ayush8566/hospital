import { create } from "zustand";
import { api } from "./api";

export const useAuth = create((set) => ({
  user: null,
  loading: false,
  error: null,
  login: async (email, password) => {
    set({ loading: true, error: null });
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("token", data.token);
    set({ user: data.user, loading: false });
  },
  fetchMe: async () => {
    const { data } = await api.get("/auth/me");
    set({ user: data });
  },
  logout: () => {
    localStorage.removeItem("token");
    set({ user: null });
  },
}));
