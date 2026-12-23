import axios from "axios";

// Khóa lưu JWT của Marcus Bookstore
export const TOKEN_KEY = "marcus-bookstore-token";

// Axios Instance dùng chung
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

// Tự động gắn JWT vào HTTP Request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Tự đăng xuất khi phiên đăng nhập không còn hợp lệ
api.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const url = error.config?.url;

      const token = localStorage.getItem(TOKEN_KEY);
      const authorization = error.config?.headers?.get("Authorization");

      const isAuthRequest =
        url === "/auth/admin/login" ||
        url === "/auth/login" ||
        url === "/auth/register";

      if (
        status === 401 &&
        !isAuthRequest &&
        token &&
        authorization === `Bearer ${token}`
      ) {
        localStorage.removeItem(TOKEN_KEY);

        window.location.replace(
          location.pathname.startsWith("/admin")
            ? "/admin/login?expired=1"
            : "/login?expired=1",
        );
      }
    }

    return Promise.reject(error);
  },
);

// Chuyển lỗi API thành thông báo dễ hiểu
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;

    // Lỗi Validation từ Backend
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return data.errors.map((e: { message: string }) => e.message).join("; ");
    }

    // Lỗi nghiệp vụ từ Backend
    if (typeof data?.message === "string" && data.message) {
      return data.message;
    }

    // Không kết nối được Backend
    if (err.code === "ERR_NETWORK") {
      return "Không kết nối được máy chủ. Back-end đã chạy chưa?";
    }

    // Request vượt quá thời gian chờ
    if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") {
      return "Máy chủ phản hồi quá lâu. Vui lòng thử lại.";
    }

    return err.message;
  }

  return "Đã có lỗi xảy ra";
}
