import { Route, Routes } from "react-router";

import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import CategoryPage from "./pages/CategoryPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";

import "./App.css";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />

        <Route path="products" element={<HomePage catalogueOnly />} />

        <Route path="products/:id" element={<ProductDetailPage />} />

        {/* BTVN 1 - Trang danh mục */}
        <Route path="category/:name" element={<CategoryPage />} />

        <Route path="cart" element={<CartPage />} />

        <Route path="checkout" element={<CheckoutPage />} />

        <Route path="orders/:id" element={<OrderSuccessPage />} />

        <Route path="about" element={<AboutPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
