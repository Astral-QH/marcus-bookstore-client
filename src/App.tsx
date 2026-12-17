import { Route, Routes } from "react-router";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import CategoryPage from "./pages/CategoryPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";

import "./App.css";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Trang công khai */}
        <Route index element={<HomePage />} />

        <Route path="products" element={<HomePage catalogueOnly />} />

        <Route path="products/:id" element={<ProductDetailPage />} />

        <Route path="category/:name" element={<CategoryPage />} />

        <Route path="cart" element={<CartPage />} />

        <Route path="about" element={<AboutPage />} />

        {/* Xác thực tài khoản */}
        <Route path="login" element={<LoginPage />} />

        <Route path="register" element={<RegisterPage />} />

        {/* Yêu cầu đăng nhập */}
        <Route
          path="checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="orders/:id"
          element={
            <ProtectedRoute>
              <OrderSuccessPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="my-orders"
          element={
            <ProtectedRoute>
              <MyOrdersPage />
            </ProtectedRoute>
          }
        />

        {/* Chỉ dành cho Admin */}
        <Route
          path="admin/products"
          element={
            <ProtectedRoute role="admin">
              <AdminProductsPage />
            </ProtectedRoute>
          }
        />
        {/* BTVN 1 - Quản trị đơn hàng */}
        <Route
          path="admin/orders"
          element={
            <ProtectedRoute role="admin">
              <AdminOrdersPage />
            </ProtectedRoute>
          }
        />
        {/* BTVN 2 - Đổi mật khẩu */}
        <Route
          path="change-password"
          element={
            <ProtectedRoute>
              <ChangePasswordPage />
            </ProtectedRoute>
          }
        />
        {/* Trang không tồn tại */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
