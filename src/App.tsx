import { useState } from "react";

import Header from "./components/Header";
import Banner from "./components/Banner";
import CategoryList from "./components/CategoryList";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import CartPanel from "./components/CartPanel";
import Footer from "./components/Footer";

import { products } from "./data/products";
import type { Product } from "./data/products";

import { filterProducts, getCategories } from "./utils/product";

import type { SortOrder } from "./utils/product";

import {
  addToCart,
  countItems,
  removeFromCart,
  updateQuantity,
} from "./utils/cart";

import type { CartItem } from "./utils/cart";

import "./App.css";

function App() {
  // 1. Quản lý state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [showCart, setShowCart] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);

  // 2. Danh mục sách
  const categories = getCategories(products);

  // 3. Lọc sản phẩm
  const visibleProducts = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
  }).filter((p) => !inStockOnly || p.stock > 0);

  // Kiểm tra người dùng có sử dụng bộ lọc
  const isFiltering =
    keyword.trim() !== "" || category !== "" || sort !== "" || inStockOnly;

  // 4. Giữ lại các danh sách của Lab 2
  const cheapProducts = filterProducts(products, {
    maxPrice: 100000,
    sort: "asc",
  });

  const lifeSkillsBooks = filterProducts(products, {
    category: "Kỹ năng sống",
  });

  const lowStockProducts = products.filter((p) => p.stock >= 1 && p.stock <= 5);

  // 5. Thêm sách vào giỏ
  const handleAdd = (product: Product) => {
    if (product.stock <= 0) return;

    setCart((prev) => addToCart(prev, product));
    setShowCart(true);
  };

  // 6. Thay đổi số lượng
  const handleChangeQuantity = (productId: number, quantity: number) => {
    setCart((prev) => updateQuantity(prev, productId, quantity));
  };

  // 7. Xóa sản phẩm khỏi giỏ
  const handleRemove = (productId: number) => {
    setCart((prev) => removeFromCart(prev, productId));
  };

  return (
    <>
      <Header
        cartCount={countItems(cart)}
        onCartClick={() => setShowCart((prev) => !prev)}
      />

      <main>
        <Banner />

        <CategoryList categories={categories} />

        <SearchBar
          keyword={keyword}
          category={category}
          sort={sort}
          categories={categories}
          inStockOnly={inStockOnly}
          onKeywordChange={setKeyword}
          onCategoryChange={setCategory}
          onSortChange={setSort}
          onInStockChange={setInStockOnly}
        />

        {isFiltering ? (
          <ProductList
            title="Kết quả tìm kiếm"
            items={visibleProducts}
            onAdd={handleAdd}
          />
        ) : (
          <>
            <ProductList
              title="Sách nổi bật"
              items={products}
              onAdd={handleAdd}
            />

            <ProductList
              title="Sách giá dưới 100.000 đ"
              items={cheapProducts}
              onAdd={handleAdd}
            />

            <ProductList
              title="Sách kỹ năng sống"
              items={lifeSkillsBooks}
              onAdd={handleAdd}
            />

            <ProductList
              title="Sách sắp hết hàng"
              items={lowStockProducts}
              onAdd={handleAdd}
            />
          </>
        )}
      </main>

      {showCart && (
        <CartPanel
          items={cart}
          onChangeQuantity={handleChangeQuantity}
          onRemove={handleRemove}
          onClose={() => setShowCart(false)}
          onClear={() => setCart([])}
        />
      )}

      <Footer />
    </>
  );
}

export default App;
