import type { ReactNode } from "react";

const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const I = ({ children }: { children: ReactNode }) => <svg {...base}>{children}</svg>;

export const Heart = ({ filled = false }: { filled?: boolean }) => (
  <svg {...base} fill={filled ? "currentColor" : "none"}>
    <path d="M12 20.5s-7.5-4.4-9-9.3C2 8 3.9 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.1 0 5 3 4 6.2-1.5 4.9-9 9.3-9 9.3Z" />
  </svg>
);
export const List = () => <I><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></I>;
export const Search = () => <I><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4-4" /></I>;
export const Sun = () => <I><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></I>;
export const Moon = () => <I><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></I>;
export const Globe = () => <I><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></I>;
export const Menu = () => <I><path d="M4 7h16M4 12h16M4 17h16" /></I>;
export const Close = () => <I><path d="M6 6l12 12M18 6 6 18" /></I>;
export const Share = () => <I><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></I>;
export const Plus = () => <I><path d="M12 5v14M5 12h14" /></I>;
export const Minus = () => <I><path d="M5 12h14" /></I>;
export const Arrow = () => <I><path d="M5 12h14M13 6l6 6-6 6" /></I>;
export const ArrowLeft = () => <I><path d="M19 12H5M11 6l-6 6 6 6" /></I>;
export const Expand = () => <I><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></I>;
export const Chat = () => <I><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></I>;
export const Wa = () => <I><path d="M20 12a8 8 0 0 1-12 6.9L4 20l1.2-3.8A8 8 0 1 1 20 12Z" /><path d="M9 9c0 3 3 6 6 6l1.2-1.4-2-1-.8.7c-1-.4-1.9-1.300-2.300-2.300l.7-.8-1-2L9 9Z" /></I>;
export const Bolt = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.8h-6.6L13.5 2Z" fill="currentColor" /></svg>
);
export const Download = () => <I><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></I>;
export const Caret = () => <svg className="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
export const ArrowUpRight = () => <I><path d="M7 17 17 7M8 7h9v9" /></I>;
export const Home = () => <I><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z" /></I>;
export const Grid = () => <I><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></I>;
export const Spark = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /></svg>;
export const File = () => <I><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5" /></I>;

export const Play = () => <I><circle cx="12" cy="12" r="9.5" /><path d="m10 8.5 5.5 3.5-5.5 3.5z" /></I>;
export const Doc = () => <I><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4M10 12h5M10 16h5" /></I>;
export const Ruler = () => <I><path d="m4 15 11-11 5 5L9 20z" /><path d="m8 11 2 2M11 8l2 2M6 13l1.5 1.5" /></I>;
export const TypeIcon = () => <I><path d="M5 6V4h14v2M12 4v16M9 20h6" /></I>;
export const Cube = () => <I><path d="m12 3 8 4.5v9L12 21l-8-4.500v-9z" /><path d="m4 7.500 8 4.500 8-4.500M12 12v9" /></I>;
export const Palette = () => <I><path d="M4 4h7v7H4zM13 13h7v7h-7z" /><path d="m16.500 3 4 4-4 4-4-4zM4 15l4 5 4-5" /></I>;
export const Lines = () => <I><path d="M4 6h16M4 10h10M4 14h16M4 18h10" /></I>;
