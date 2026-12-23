import { createContext } from "react";

import type { User } from "../types/auth";

// Kiểu dữ liệu của Auth Context
export type AuthContextValue = {
  user: User | null;

  loading: boolean;

  login: (
    email: string,
    password: string,
    management?: boolean,
  ) => Promise<User>;

  register: (
    fullName: string,
    email: string,
    password: string,
  ) => Promise<User>;

  logout: () => void;
};

// Khởi tạo Auth Context
export const AuthContext = createContext<AuthContextValue | null>(null);
