import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getAllProducts } from "../services/productService";
import { getCategories } from "../utils/product";

export default function CategoryPage() {
  const { name } = useParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Tải dữ liệu sách
  useEffect(() => {
    let cancelled = false;

    getAllProducts()
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="container status">Đang tải danh mục sách...</p>;
  }

  if (error) {
    return <p className="container status error">{error}</p>;
  }

  // Lấy danh sách danh mục
  const categories = getCategories(products);

  // Lọc sách theo danh mục trên URL
  const categoryProducts = products.filter((p) => p.category === name);

  // Kiểm tra danh mục có tồn tại
  if (!name || !categories.includes(name)) {
    return (
      <div className="container status">
        <h2>Không tìm thấy danh mục.</h2>

        <Link to="/products">← Xem tất cả sách</Link>
      </div>
    );
  }

  return (
    <>
      <section className="container category-page">
        <div className="breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link to="/products">Sách</Link>
          <span>/</span>
          <span>{name}</span>
        </div>

        <div className="category-navigation">
          <Link to="/products" className="category-link">
            Tất cả sách
          </Link>

          {categories.map((category) => (
            <Link
              key={category}
              to={`/category/${encodeURIComponent(category)}`}
              className={
                category === name ? "category-link active" : "category-link"
              }
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      <ProductList title={name} items={categoryProducts} />
    </>
  );
}
