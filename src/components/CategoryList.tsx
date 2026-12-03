type Props = {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
};

export default function CategoryList({
  categories,
  selectedCategory,
  onCategoryChange,
}: Props) {
  return (
    <section className="container">
      <h2>Danh mục sách</h2>

      <div className="category-list">
        <button
          type="button"
          className={selectedCategory === "" ? "active" : ""}
          onClick={() => onCategoryChange("")}
        >
          Tất cả
        </button>

        {categories.map((category) => (
          <button
            type="button"
            key={category}
            className={selectedCategory === category ? "active" : ""}
            onClick={() => onCategoryChange(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}
