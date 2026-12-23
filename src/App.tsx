import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";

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
const AdminProductsPage = lazy(() => import("./pages/admin/AdminProductsPage"));
const AdminOrdersPage = lazy(() => import("./pages/admin/AdminOrdersPage"));
import ChangePasswordPage from "./pages/ChangePasswordPage";

import "./App.css";
import AdminLayout from "./components/AdminLayout";
import Overview from "./pages/admin/Overview";

import { Sessions, Accounts } from "./pages/Accounts";
import { Catalog, Inventory } from "./pages/admin/Catalog";
import {
  Account,
  Profile,
  Reviews,
  SavedBooks,
  Addresses,
  Notices,
  Reset,
} from "./pages/Personal";
import { Promotions, Settings } from "./pages/admin/Promotions";
import { Reports } from "./pages/admin/Reports";
import { Reading } from "./pages/Reading";
function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    const publicPage = /^\/(?:products(?:\/\d+)?|category\/[^/]+|about)?$/.test(
      pathname,
    );
    document
      .querySelector('meta[name="robots"]')
      ?.setAttribute(
        "content",
        publicPage ? "index,follow" : "noindex,nofollow",
      );
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", location.origin + pathname);
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        publicPage
          ? "Khám phá sách theo thể loại, tác giả và nhà xuất bản tại Marcus Bookstore."
          : "Marcus Bookstore",
      );
    document.title =
      (pathname === "/products"
        ? "Tủ sách · "
        : pathname.startsWith("/admin")
          ? "Quản lý · "
          : pathname.startsWith("/account")
            ? "Tài khoản · "
            : "") + "Marcus Bookstore";
  }, [pathname]);
  return (
    <Suspense fallback={<p role="status">Đang tải…</p>}>
      <Routes>
        <Route path="admin/login" element={<LoginPage management />} />
        <Route
          path="admin"
          element={
            <ProtectedRoute role="management">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="orders/:id" element={<OrderSuccessPage />} />
          <Route path="categories" element={<Catalog />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="profile" element={<Profile />} />
          <Route path="reviews" element={<Reviews admin />} />
          <Route path="promotions" element={<Promotions />} />
          <Route path="settings" element={<Settings />} />
          <Route path="reports" element={<Reports key="reports" />} />
          <Route path="audit-logs" element={<Reports key="logs" audit />} />
          <Route path="staff" element={<Accounts key="staff" staff />} />
          <Route path="customers" element={<Accounts key="customers" />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="password" element={<ChangePasswordPage />} />
        </Route>
        <Route element={<Layout />}>
          {/* Trang công khai */}
          <Route path="forgot" element={<Reset forgot />} />
          <Route path="reset" element={<Reset />} />
          <Route
            path="account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          >
            <Route index element={<Profile />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="orders" element={<MyOrdersPage />} />
            <Route path="wishlists" element={<SavedBooks />} />
            <Route path="reading" element={<Reading />} />
            <Route path="viewed" element={<SavedBooks viewed />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="notifications" element={<Notices />} />
            <Route path="sessions" element={<Sessions />} />
            <Route path="password" element={<ChangePasswordPage />} />
          </Route>
          <Route index element={<HomePage />} />

          <Route path="products" element={<HomePage catalogueOnly />} />

          <Route path="products/:id" element={<ProductDetailPage />} />

          <Route path="category/:name" element={<CategoryPage />} />

          <Route
            path="cart"
            element={
              <ProtectedRoute role="shop">
                <CartPage />
              </ProtectedRoute>
            }
          />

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
    </Suspense>
  );
}

export default App;
