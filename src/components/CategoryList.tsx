import { useId, useState } from "react";

type Props = {
  categories: string[];
  categoryCounts: Record<string, number>;

  onCategoryChange: (value: string) => void;
};

import { Icon, type SymbolName } from "./AdminIcon";
const picks: Record<string, SymbolName> = {
  "Văn học": "book",
  "Kinh doanh": "reports",
  "Kỹ năng sống": "leaf",
  "Tâm lý học": "heart",
  "Phát triển bản thân": "stars",
  "Lịch sử": "clock",
};
export default function CategoryList({
  categories,
  categoryCounts,
  onCategoryChange,
}: Props) {
  const [expanded, setExpanded] = useState(false),
    id = useId();
  const ordered = [
    ...new Set([
      ...Object.keys(picks).filter((n) => categories.includes(n)),
      ...categories,
    ]),
  ];
  return (
    <section className="container discovery">
      <div className="product-list-heading">
        <h2 className="section-title">Khám phá theo thể loại</h2>
        {categories.length > 6 && (
          <button
            className="view-all-link"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Thu gọn" : "Tất cả thể loại"}
            <Icon name="down" size={16} />
          </button>
        )}
      </div>
      <div id={id}>
        {ordered.slice(0, expanded ? undefined : 6).map((n) => (
          <button key={n} onClick={() => onCategoryChange(n)}>
            <i>
              <Icon name={picks[n] ?? "products"} size={21} />
            </i>
            <span>
              {n}
              {categoryCounts[n] != null && (
                <small>{categoryCounts[n]} cuốn</small>
              )}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
