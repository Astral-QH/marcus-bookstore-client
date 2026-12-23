import { useEffect, useState } from "react";
import Banner from "./Banner";
import { Link } from "react-router";

import type { Product } from "../data/products";

type Props = {
  products: Product[];
};

import { Icon } from "./AdminIcon";
const SLIDES = [
  {
    label: "Marcus Bookstore",
    title: "Mở trang sách,",
    description: "mở thế giới mới.",
    button: "Khám phá tủ sách",
    to: "/products",
    bookIds: [6, 2, 3],
    theme: "marcus",
  },
  {
    id: 1,
    label: "Marcus Selection · 01",
    title: "Mỗi ngày, một phiên bản tốt hơn",
    description: "Khám phá những cuốn sách giúp bạn phát triển bản thân.",
    button: "Khám phá ngay",
    to: "/category/Ph%C3%A1t%20tri%E1%BB%83n%20b%E1%BA%A3n%20th%C3%A2n",
    bookIds: [14, 6],
    theme: "growth",
  },
  {
    id: 2,
    label: "Marcus Selection · 02",
    title: "Bước vào thế giới văn chương",
    description: "Những câu chuyện đáng đọc và những hành trình đáng nhớ.",
    button: "Khám phá văn học",
    to: "/category/V%C4%83n%20h%E1%BB%8Dc",
    bookIds: [2, 10],
    theme: "literature",
  },
  {
    id: 3,
    label: "Marcus Selection · 03",
    title: "Sách hay, giá dưới 100.000 đ",
    description: "Tìm kiếm những cuốn sách phù hợp với ngân sách của bạn.",
    button: "Xem bộ sưu tập",
    to: "/products?collection=under-100k",
    bookIds: [1, 5],
    theme: "budget",
  },
];

export default function BookCarousel({ products }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  const [playing, setPlaying] = useState(false);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const shouldRotate = playing && !hovered && !focused;

  const activeSlide = SLIDES[activeIndex];

  const books = activeSlide.bookIds.flatMap((id) => {
    const book = products.find((p) => p.id === id);
    return book ? [book] : [];
  });

  // Tự động chuyển slide sau 5 giây
  useEffect(() => {
    if (!shouldRotate) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [shouldRotate]);

  const previousSlide = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section
      className={"container showcase " + activeSlide.theme}
      aria-label="Bộ sưu tập sách nổi bật"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      <Banner {...activeSlide} />
      <div className="display-books">
        {(books.length ? books : products.slice(0, 3)).map((b) => (
          <Link key={b.id} to={"/products/" + b.id}>
            <img alt={b.name} src={b.image || "/favicon.svg"} />
          </Link>
        ))}
        <i aria-hidden="true">✦</i>
        <i aria-hidden="true">✧</i>
        <i aria-hidden="true">✦</i>
      </div>
      <div className="slide-controls">
        <button aria-label="Trước" onClick={previousSlide}>
          <Icon name="next" size={16} />
        </button>
        {SLIDES.map((s, i) => (
          <button
            key={s.theme}
            aria-label={s.title}
            aria-current={i === activeIndex}
            onClick={() => setActiveIndex(i)}
          />
        ))}
        <button aria-label="Sau" onClick={nextSlide}>
          <Icon name="next" size={16} />
        </button>
        <button
          aria-label={playing ? "Dừng tự động chuyển" : "Tự động chuyển"}
          onClick={() => {
            setHovered(false);
            setFocused(false);
            setPlaying(!playing);
          }}
        >
          {playing ? "Ⅱ" : "▷"}
        </button>
      </div>
    </section>
  );
}
