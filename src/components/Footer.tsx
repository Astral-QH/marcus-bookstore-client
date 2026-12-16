const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <h3>Marcus Bookstore</h3>

        <p>
          © {CURRENT_YEAR} Marcus Bookstore. Nơi kết nối tri thức và đam mê đọc
          sách.
        </p>

        <p>Hotline: 1900 0000</p>

        <p>Email: marcusbookstore@example.com</p>
      </div>
    </footer>
  );
}
