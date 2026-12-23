import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { Icon } from "./AdminIcon";
import "./management.css";
import "./dashboard.css";

const pages = {
  home: "Tổng quan",
  orders: "Đơn hàng",
  products: "Sách",
  categories: "Danh mục",
  inventory: "Kho sách",
  customers: "Khách hàng",
  promotions: "Mã giảm giá",
  reviews: "Đánh giá",
  reports: "Báo cáo",
  staff: "Nhân viên",
  "audit-logs": "Nhật ký",
  settings: "Cài đặt",
  profile: "Hồ sơ",
  sessions: "Phiên đăng nhập",
  password: "Đổi mật khẩu",
};
type Page = keyof typeof pages;
const groups: { title: string; keys: Page[] }[] = [
  { title: "Điều hành", keys: ["home", "orders", "reports"] },
  { title: "Nhà sách", keys: ["products", "categories", "inventory"] },
  { title: "Kinh doanh", keys: ["customers", "promotions", "reviews"] },
  { title: "Hệ thống", keys: ["staff", "audit-logs", "settings"] },
];
const accountPages: Page[] = ["profile", "sessions", "password"];
const roles = {
  admin: "Quản trị viên",
  order_staff: "Nhân viên đơn hàng",
  inventory_staff: "Nhân viên kho",
  customer: "Khách hàng",
};
function permitted(role: string | undefined, key: Page) {
  return (
    role === "admin" ||
    key === "home" ||
    accountPages.includes(key) ||
    (role === "inventory_staff" &&
      ["products", "categories", "inventory"].includes(key)) ||
    (role === "order_staff" && key === "orders")
  );
}
function AdminSidebar({ close }: { close?: () => void }) {
  const { user } = useAuth();
  return (
    <>
      <div className="mc-brand">
        <Link to="/admin" onClick={close} aria-label="Marcus Bookstore">
          <span className="mc-mark">
            <Icon name="book" size={24} />
          </span>
          <span>
            Marcus<small>Bookstore</small>
          </span>
        </Link>
        {close && (
          <button className="mc-icon" onClick={close} aria-label="Đóng menu">
            <Icon name="close" />
          </button>
        )}
      </div>
      <nav aria-label="Quản lý">
        {groups.map((group) => {
          const links = group.keys.filter((key) => permitted(user?.role, key));
          return (
            links.length > 0 && (
              <div key={group.title} className="mc-group">
                <h2>{group.title}</h2>
                {links.map((key) => (
                  <NavLink
                    key={key}
                    to={key === "home" ? "/admin" : "/admin/" + key}
                    end={key === "home"}
                    onClick={close}
                    title={pages[key]}
                    aria-label={pages[key]}
                  >
                    <Icon name={key} />
                    <span>{pages[key]}</span>
                  </NavLink>
                ))}
              </div>
            )
          );
        })}
      </nav>
      <Link
        className="mc-back"
        to="/"
        onClick={close}
        title="Về cửa hàng"
        aria-label="Về cửa hàng"
      >
        <Icon name="store" />
        <span>Về cửa hàng</span>
        <Icon name="arrow" size={16} />
      </Link>
    </>
  );
}
function AdminTopbar({
  page,
  detail,
  collapsed,
  toggle,
  show,
}: {
  page: Page;
  detail?: string;
  collapsed: boolean;
  toggle: () => void;
  show: () => void;
}) {
  const { user, logout } = useAuth(),
    go = useNavigate();
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");
  useEffect(() => {
    const click = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", click);
    document.addEventListener("focusin", click);
    return () => {
      document.removeEventListener("pointerdown", click);
      document.removeEventListener("focusin", click);
    };
  }, []);
  const initials = user?.fullName
    .trim()
    .split(/\s+/)
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
  return (
    <header className="mc-top">
      <button
        className="mc-icon mc-wide"
        aria-label={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
        aria-expanded={!collapsed}
        onClick={toggle}
      >
        <Icon name="panel" />
      </button>
      <button
        className="mc-icon mc-small"
        aria-label="Mở menu"
        aria-haspopup="dialog"
        onClick={show}
      >
        <Icon name="menu" />
      </button>
      <div className="mc-crumb">
        <Link to="/admin">Quản lý</Link>
        <Icon name="next" size={14} />
        <strong>
          {pages[page]}
          {detail && " #" + detail}
        </strong>
      </div>
      <details
        className="mc-user"
        ref={menu}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            close();
            menu.current?.querySelector("summary")?.focus();
          }
        }}
      >
        <summary aria-label="Menu tài khoản">
          <span className="mc-avatar">{initials}</span>
          <span className="mc-name">
            {user?.fullName}
            {user && roles[user.role] !== user.fullName && (
              <small>{roles[user.role]}</small>
            )}
          </span>
          <Icon name="down" size={15} />
        </summary>
        <div>
          {accountPages.map((key) => (
            <Link key={key} onClick={close} to={"/admin/" + key}>
              <Icon name={key} size={17} />
              {pages[key]}
            </Link>
          ))}
          <button
            onClick={() => {
              logout();
              go("/admin/login", { replace: true });
            }}
          >
            <Icon name="logout" size={17} />
            Đăng xuất
          </button>
        </div>
      </details>
    </header>
  );
}
export default function AdminLayout() {
  const { user } = useAuth(),
    location = useLocation(),
    parts = location.pathname.split("/");
  const page = (parts[2]?.toLowerCase() || "home") as Page;
  const [collapsed, setCollapsed] = useState(false),
    drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    drawer.current?.close();
  }, [location.pathname]);
  return (
    <div className={"desk" + (collapsed ? " mc-compact" : "")}>
      <aside className="mc-side">
        <AdminSidebar />
      </aside>
      <dialog
        ref={drawer}
        aria-label="Điều hướng quản lý"
        className="mc-drawer"
        onClick={(e) => {
          if (e.target === drawer.current) drawer.current.close();
        }}
      >
        <div className="mc-side">
          <AdminSidebar close={() => drawer.current?.close()} />
        </div>
      </dialog>
      <div className="mc-workspace">
        <AdminTopbar
          page={page}
          detail={parts[3]}
          collapsed={collapsed}
          toggle={() => setCollapsed(!collapsed)}
          show={() => drawer.current?.showModal()}
        />
        <main>
          {permitted(user?.role, page) ? (
            <Outlet />
          ) : (
            <p role="alert">Bạn không có quyền truy cập.</p>
          )}
        </main>
      </div>
    </div>
  );
}
