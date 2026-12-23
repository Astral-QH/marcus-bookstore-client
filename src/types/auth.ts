export type UserRole = "customer" | "admin" | "order_staff" | "inventory_staff";

// Thông tin công khai của người dùng
export type User = {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
};

// Kết quả đăng ký và đăng nhập
export type AuthResponse = {
  user: User;
  token: string;
};
