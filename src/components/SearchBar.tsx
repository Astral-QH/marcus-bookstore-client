import type { SortOrder } from "../utils/product";

type Props = {
  keyword: string;
  category: string;
  sort: SortOrder | "";
  categories: string[];
  inStockOnly: boolean;

  onKeywordChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: SortOrder | "") => void;
  onInStockChange: (value: boolean) => void;
};

export default function SearchBar(props: Props) {
  return (
    <div className="container search-bar">

      {/* Tìm kiếm sách */}
      <input
        type="text"
        placeholder="Tìm kiếm sách..."
        aria-label="Tìm kiếm sách"
        value={props.keyword}
        onChange={(e) =>
          props.onKeywordChange(e.target.value)
        }
      />

      {/* Lọc danh mục */}
      <select
        aria-label="Danh mục"
        value={props.category}
        onChange={(e) =>
          props.onCategoryChange(e.target.value)
        }
      >
        <option value="">Tất cả danh mục</option>

        {props.categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      {/* Sắp xếp giá */}
      <select
        aria-label="Sắp xếp giá"
        value={props.sort}
        onChange={(e) =>
          props.onSortChange(
            e.target.value as SortOrder | ""
          )
        }
      >
        <option value="">Sắp xếp mặc định</option>
        <option value="asc">Giá tăng dần</option>
        <option value="desc">Giá giảm dần</option>
      </select>

      {/* Chỉ hiện sách còn hàng */}
      <label className="stock-filter">
        <input
          type="checkbox"
          checked={props.inStockOnly}
          onChange={(e) =>
            props.onInStockChange(e.target.checked)
          }
        />

        Chỉ hiện sách còn hàng
      </label>

    </div>
  );
}