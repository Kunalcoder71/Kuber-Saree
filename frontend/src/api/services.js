import api from "./axios";

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  verifyEmail: (data) => api.post("/auth/verify-email", data),
  resendOTP: (email) => api.post("/auth/resend-otp", { email }),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  refreshToken: () => api.post("/auth/refresh-token"),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
  resetPassword: (data) => api.post(`/auth/reset-password?email=${encodeURIComponent(data.email)}`, { token: data.token, password: data.password }),
  changePassword: (data) => api.post("/auth/change-password", data),
  getMe: () => api.get("/auth/me"),
};

// ─── User ─────────────────────────────────────────────────────────────────────
export const userAPI = {
  updateProfile: (data) => api.patch("/users/profile", data),
  updateAvatar: (file) => {
    const fd = new FormData();
    fd.append("avatar", file);
    return api.patch("/users/avatar", fd, { headers: { "Content-Type": "multipart/form-data" } });
  },
  getAddresses: () => api.get("/users/addresses"),
  addAddress: (data) => api.post("/users/addresses", data),
  updateAddress: (id, data) => api.patch(`/users/addresses/${id}`, data),
  deleteAddress: (id) => api.delete(`/users/addresses/${id}`),
  getWishlist: () => api.get("/users/wishlist"),
  toggleWishlist: (productId) => api.post(`/users/wishlist/${productId}`),
};

// ─── Categories ───────────────────────────────────────────────────────────────
export const categoryAPI = {
  getAll: () => api.get("/categories"),
  getBySlug: (slug) => api.get(`/categories/${slug}`),
  create: (fd) => api.post("/categories", fd, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id, fd) => api.patch(`/categories/${id}`, fd, { headers: { "Content-Type": "multipart/form-data" } }),
  delete: (id) => api.delete(`/categories/${id}`),
};

// ─── Products ─────────────────────────────────────────────────────────────────
export const productAPI = {
  getAll: (params) => api.get("/products", { params }),
  getBySlug: (slug) => api.get(`/products/slug/${slug}`),
  getById: (id) => api.get(`/products/${id}`),
  create: (fd) => api.post("/products", fd, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id, fd) => api.patch(`/products/${id}`, fd, { headers: { "Content-Type": "multipart/form-data" } }),
  delete: (id) => api.delete(`/products/${id}`),
  removeImage: (id, publicId) => api.patch(`/products/${id}/remove-image`, { publicId }),
};

// ─── Cart ─────────────────────────────────────────────────────────────────────
export const cartAPI = {
  get: () => api.get("/cart"),
  addItem: (productId, quantity = 1) => api.post("/cart/items", { productId, quantity }),
  updateItem: (productId, quantity) => api.patch(`/cart/items/${productId}`, { quantity }),
  removeItem: (productId) => api.delete(`/cart/items/${productId}`),
  clear: () => api.delete("/cart"),
  applyCoupon: (code) => api.post("/cart/coupon", { code }),
  removeCoupon: () => api.delete("/cart/coupon"),
};

// ─── Orders ───────────────────────────────────────────────────────────────────
export const orderAPI = {
  create: (data) => api.post("/orders", data),
  verifyPayment: (data) => api.post("/orders/verify-payment", data),
  paymentFailed: (orderId) => api.post("/orders/payment-failed", { orderId }),
  getMyOrders: (params) => api.get("/orders/my-orders", { params }),
  getById: (id) => api.get(`/orders/${id}`),
  cancel: (id, reason) => api.post(`/orders/${id}/cancel`, { reason }),
  // Admin
  getAll: (params) => api.get("/orders", { params }),
  getStats: () => api.get("/orders/admin/stats"),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
};

// ─── Reviews ──────────────────────────────────────────────────────────────────
export const reviewAPI = {
  getForProduct: (productId, params) => api.get(`/reviews/product/${productId}`, { params }),
  create: (productId, data) => api.post(`/reviews/product/${productId}`, data),
  update: (reviewId, data) => api.patch(`/reviews/${reviewId}`, data),
  delete: (reviewId) => api.delete(`/reviews/${reviewId}`),
};

// ─── Coupons (Admin) ──────────────────────────────────────────────────────────
export const couponAPI = {
  getAll: (params) => api.get("/coupons", { params }),
  getById: (id) => api.get(`/coupons/${id}`),
  create: (data) => api.post("/coupons", data),
  update: (id, data) => api.patch(`/coupons/${id}`, data),
  delete: (id) => api.delete(`/coupons/${id}`),
};

// ─── Contact ──────────────────────────────────────────────────────────────────
export const contactAPI = {
  send: (data) => api.post("/contact", data),
  getAll: (params) => api.get("/contact", { params }),
  updateStatus: (id, status) => api.patch(`/contact/${id}/status`, { status }),
  delete: (id) => api.delete(`/contact/${id}`),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getRevenueTrend: (days = 30) => api.get("/admin/dashboard/revenue-trend", { params: { days } }),
  getUsers: (params) => api.get("/admin/users", { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUserStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
};
