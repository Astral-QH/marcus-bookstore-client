const shapes = {
  search: "M17 10a7 7 0 11-14 0 7 7 0 0114 0 M15 15l6 6",
  bag: "M5 7h14l2 14H3z M9 10V5a3 3 0 016 0v5",
  heart: "M12 21L4 13C-3 6 6 0 12 7 18 0 27 6 20 13z",
  pin: "M12 22S4 14 4 10a8 8 0 0116 0c0 4-8 12-8 12z M15 10a3 3 0 11-6 0 3 3 0 016 0",
  bell: "M4 17q2-2 2-7a6 6 0 0112 0q0 5 2 7z M10 20q2 3 4 0M12 2v2",
  leaf: "M4 17Q0 5 21 3q0 20-15 16 M2 22l12-12",
  stars: "M10 4Q10 13 2 13q8 0 8 9 0-9 8-9-8 0-8-9z M19 2v6m-3-3h6",
  check: "M4 12l5 5L20 6",

  home: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  products: "M3 4h4v16H3z M10 4h3v16h-3z M15 5l3-1 4 15-3 1z M3 8h4 M3 16h4",
  orders: "M5 4h3m8 0h3v17H5V4 M9 2h6v4H9z M9 11h6m-6 5h6",
  categories: "M3 6h7l2 3h9v11H3z M4 6V4h7l2 2h7v3",
  inventory: "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5",
  reports: "M4 3v17h17 M9 15v-4m5 4V5m5 10V8",
  customers:
    "M15 20v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2 M12 7a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0 M16 4a3.5 3.5 0 010 7m1 3q5 0 5 6",
  staff: "M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M9 11l2 2 4-4",
  reviews:
    "M4 3h16q2 0 2 2v11q0 2-2 2H9l-6 4v-4q-1 0-1-2V5q0-2 2-2z M12 6l1.3 2.7 3 .4-2.1 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.1-2.1 3-.4z",
  promotions:
    "M3 5h18v5a2 2 0 000 4v5H3v-5a2 2 0 000-4z M9 15l6-6 M9 9h.1m5.9 6h.1",
  settings:
    "M9 3h6l.6 2.5 2 .9 2.4-.7 2.2 4.5-2 1.8 2 1.8-2.2 4.5-2.4-.7-2 .9L15 21H9l-.6-2.5-2-.9-2.4.7-2.2-4.5 2-1.8-2-1.8L4 5.7l2.4.7 2-.9z M15 12a3 3 0 11-6 0 3 3 0 016 0",
  "audit-logs": "M3 10a9 9 0 119 11 9 9 0 01-8-5 M3 4v6h6 M12 7v5l4 2",
  store:
    "M4 12v9h16v-9 M2 9l2-6h16l2 6a3.33 3.33 0 01-6.66 0 3.34 3.34 0 01-6.68 0A3.33 3.33 0 012 9z M9 21v-6h6v6",
  profile: "M16 7a4 4 0 11-8 0 4 4 0 018 0 M4 21v-2q0-6 8-6t8 6v2",
  sessions: "M3 4h18v13H3z M12 17v3 M8 21h8",
  password: "M5 10h14v11H5z M8 10V7a4 4 0 018 0v3 M12 14v3",
  logout: "M10 4H4v16h6 M8 12h13m-5-5 5 5-5 5",
  next: "M9 6l6 6-6 6",
  down: "M6 9l6 6 6-6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  menu: "M3 5h18M3 12h18M3 19h18",
  panel: "M3 4h18v16H3z M9 4v16",
  close: "M5 5l14 14M5 19L19 5",
  calendar:
    "M3 5h18v16H3z M3 10h18 M8 3v4m8-4v4 M7 14h1m3 0h1m3 0h1m-9 3h1m3 0h1",
  cash: "M20 8H5a2 2 0 010-4h13v4 M3 6v12q0 2 2 2h15V8 M21 12h-5a2 2 0 000 4h5z",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14",
  refresh: "M21 10a9 9 0 00-17-2l-1 2m0-6v6h6m-6 4a9 9 0 0017 2l1-2m0 6v-6h-6",
  clock: "M21 12a9 9 0 11-18 0 9 9 0 0118 0 M12 7v5l3 2",
  alert: "M12 3L2 21h20z M12 10v4m0 3v.1",
};
export type SymbolName = keyof typeof shapes;
export function Icon({ name, size = 19 }: { name: SymbolName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={shapes[name]} />
    </svg>
  );
}
