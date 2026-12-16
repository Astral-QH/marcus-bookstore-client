import axios from "axios";

// Axios Instance dùng chung cho toàn bộ ứng dụng
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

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

    // Yêu cầu vượt thời gian chờ
    if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") {
      return "Máy chủ phản hồi quá lâu. Vui lòng thử lại.";
    }

    return err.message;
  }

  return "Đã có lỗi xảy ra";
}
