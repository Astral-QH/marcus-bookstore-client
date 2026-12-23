import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { PersonalProvider } from "../pages/Personal";
import Header from "./Header";
import Footer from "./Footer";
import CartToast from "./CartToast";

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <PersonalProvider>
      <div className="shop">
        <Header />

        <main>
          <Outlet />
        </main>

        <Footer />

        <CartToast />
      </div>
    </PersonalProvider>
  );
}
