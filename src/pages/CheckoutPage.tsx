import { useState, useRef } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { useCart } from "../hooks/useCart";
import { createOrder } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";
import { useAuth } from "../hooks/useAuth";

type FormData = {
  customerName: string;
  phone: string;
  address: string;
};

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const { user } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState<FormData>({
    customerName: user?.fullName ?? "",
    phone: "",
    address: "",
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const submittingRef = useRef(false);

  // Cập nhật thông tin giao hàng
  const handleChange = (name: keyof FormData, value: string) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));
  };

  // Kiểm tra thông tin trước khi gửi
  const validate = (): boolean => {
    const e: Partial<FormData> = {};

    if (
      form.customerName.trim().length < 2 ||
      form.customerName.trim().length > 100
    ) {
      e.customerName = "Họ tên phải từ 2 đến 100 ký tự.";
    }

    if (!/^0\d{9}$/.test(form.phone.trim())) {
      e.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0.";
    }

    if (form.address.trim().length < 5 || form.address.trim().length > 255) {
      e.address = "Địa chỉ phải từ 5 đến 255 ký tự.";
    }

    setErrors(e);

    return Object.keys(e).length === 0;
  };

  // Gửi đơn hàng tới Backend
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (submittingRef.current || items.length === 0) return;
    if (!validate()) return;

    submittingRef.current = true;
    setSubmitting(true);
    setServerError("");

    try {
      const order = await createOrder({
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),

        items: items.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })),
      });

      clear();

      navigate(`/orders/${order.id}`, {
        replace: true,
      });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="container status">
        <h2>Giỏ sách đang trống.</h2>

        <Link to="/products">← Tiếp tục mua sắm</Link>
      </section>
    );
  }

  return (
    <section className="container checkout-page">
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>

        <Link to="/cart">Giỏ sách</Link>
        <span>/</span>

        <span>Đặt hàng</span>
      </div>

      <h2 className="section-title">Đặt hàng</h2>

      <div className="checkout">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <h3>Thông tin giao hàng</h3>

          <label>
            Họ và tên
            <input
              type="text"
              autoComplete="name"
              value={form.customerName}
              disabled={submitting}
              onChange={(e) => handleChange("customerName", e.target.value)}
              placeholder="Nhập họ và tên"
            />
            {errors.customerName && (
              <small className="error">{errors.customerName}</small>
            )}
          </label>

          <label>
            Số điện thoại
            <input
              type="tel"
              autoComplete="tel"
              value={form.phone}
              disabled={submitting}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder="Nhập số điện thoại"
            />
            {errors.phone && <small className="error">{errors.phone}</small>}
          </label>

          <label>
            Địa chỉ giao hàng
            <textarea
              rows={4}
              autoComplete="street-address"
              value={form.address}
              disabled={submitting}
              onChange={(e) => handleChange("address", e.target.value)}
              placeholder="Nhập địa chỉ nhận sách"
            />
            {errors.address && (
              <small className="error">{errors.address}</small>
            )}
          </label>

          {serverError && (
            <p className="error" role="alert">
              {serverError}
            </p>
          )}

          <button type="submit" className="btn" disabled={submitting}>
            {submitting
              ? "Đang xử lý đơn hàng..."
              : `Đặt hàng · ${formatPrice(total)}`}
          </button>

          <Link to="/cart" className="back-link">
            ← Quay lại giỏ sách
          </Link>
        </form>

        <aside className="cart-summary checkout-summary">
          <h3>Tóm tắt đơn hàng</h3>

          {items.map(({ product, quantity }) => (
            <div className="checkout-item" key={product.id}>
              <img
                src={
                  product.image ||
                  "https://placehold.co/400x600?text=Marcus+Bookstore"
                }
                alt={product.name}
              />

              <div className="checkout-item-info">
                <strong>{product.name}</strong>
                <small>Số lượng: {quantity}</small>

                <span>{formatPrice(product.price * quantity)}</span>
              </div>
            </div>
          ))}

          <div className="summary-total">
            <span>Tổng cộng</span>
            <strong>{formatPrice(total)}</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}
