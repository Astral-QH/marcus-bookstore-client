import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import CartToast from "./CartToast";

export default function Layout() {
  return (
    <>
      <Header />

      <main>
        <Outlet />
      </main>

      <Footer />

      <CartToast />
    </>
  );
}
