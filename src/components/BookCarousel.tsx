import { useEffect, useState } from "react";
import { Link } from "react-router";

import type { Product } from "../data/products";

type Props = {
  products: Product[];
};

const SLIDES = [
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

  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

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
      className="container book-carousel"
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
      <div className={`book-carousel-panel ${activeSlide.theme}`}>
        <div
          key={activeSlide.id}
          className="book-carousel-slide"
          aria-live={shouldRotate ? "off" : "polite"}
        >
          <div className="book-carousel-content">
            <span className="book-carousel-label">{activeSlide.label}</span>

            <h2>{activeSlide.title}</h2>

            <p>{activeSlide.description}</p>

            <Link to={activeSlide.to} className="book-carousel-link">
              {activeSlide.button}
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="book-carousel-covers">
            {books.map((book) => (
              <Link
                key={book.id}
                to={`/products/${book.id}`}
                className="book-carousel-cover"
              >
                <img src={book.image} alt={book.name} loading="lazy" />
              </Link>
            ))}
          </div>
        </div>

        <div className="book-carousel-controls">
          <button
            type="button"
            className="book-carousel-arrow"
            onClick={previousSlide}
            aria-label="Slide trước"
          >
            ‹
          </button>

          <div className="book-carousel-dots">
            {SLIDES.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={`book-carousel-dot${
                  index === activeIndex ? " active" : ""
                }`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Chuyển đến slide ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
              />
            ))}
          </div>

          <button
            type="button"
            className="book-carousel-arrow"
            onClick={nextSlide}
            aria-label="Slide tiếp theo"
          >
            ›
          </button>

          <button
            type="button"
            className="book-carousel-play"
            onClick={() => setPlaying((prev) => !prev)}
            aria-label={
              playing
                ? "Tạm dừng tự động chuyển slide"
                : "Bật tự động chuyển slide"
            }
          >
            {playing ? "Ⅱ" : "▷"}
          </button>
        </div>
      </div>
    </section>
  );
}
