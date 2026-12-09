import { useId, useState } from "react";

type Props = {
  categories: string[];
  categoryCounts: Record<string, number>;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
};

const DEFAULT_LIMIT = 8;

export default function CategoryList({
  categories,
  categoryCounts,
  selectedCategory,
  onCategoryChange,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  const totalBooks = categories.reduce(
    (total, category) => total + (categoryCounts[category] ?? 0),
    0,
  );

  // Giới hạn số danh mục hiển thị
  const visibleCategories = expanded
    ? categories
    : categories.slice(0, DEFAULT_LIMIT);

  // Giữ danh mục đang chọn luôn xuất hiện
  const displayedCategories =
    !expanded &&
    categories.includes(selectedCategory) &&
    !visibleCategories.includes(selectedCategory)
      ? [...visibleCategories.slice(0, -1), selectedCategory]
      : visibleCategories;

  return (
    <section className="container category-section">
      <span className="category-eyebrow">Marcus Collection</span>

      <div className="category-heading">
        <div>
          <h2>Khám phá danh mục</h2>

          <p>
            {categories.length} danh mục · {totalBooks} đầu sách
          </p>
        </div>

        <button
          type="button"
          className={`category-all${selectedCategory === "" ? " active" : ""}`}
          aria-pressed={selectedCategory === ""}
          onClick={() => onCategoryChange("")}
        >
          Tất cả sách
        </button>
      </div>

      <div className="category-list" id={listId}>
        {displayedCategories.map((category) => (
          <button
            type="button"
            key={category}
            className={`category-card${selectedCategory === category ? " active" : ""}`}
            aria-pressed={selectedCategory === category}
            onClick={() => onCategoryChange(category)}
          >
            <span className="category-name">{category}</span>

            <span className="category-meta">
              <span>
                {String(categoryCounts[category] ?? 0).padStart(2, "0")} đầu
                sách
              </span>

              <span className="category-arrow" aria-hidden="true">
                ↗
              </span>
            </span>
          </button>
        ))}
      </div>

      {categories.length > DEFAULT_LIMIT && (
        <button
          type="button"
          className="category-toggle"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded
            ? "Thu gọn danh mục"
            : `Xem thêm ${categories.length - DEFAULT_LIMIT} danh mục`}

          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={expanded ? "rotated" : ""}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      )}
    </section>
  );
}
