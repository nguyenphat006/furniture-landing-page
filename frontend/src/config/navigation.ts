// Phân loại sản phẩm và chất liệu sống ở data/catalog (mock, sau thay bằng DB)
import { categorySlugs, catalogHref, materialSlugs } from "@/data/catalog";
export { materialSlugs, type MaterialSlug } from "@/data/catalog";

export const navKeys = [
  "about",
  "capabilities",
  "materials",
  "products",
  "projects",
  "news",
  "contact",
] as const;

export type NavKey = (typeof navKeys)[number];

export const navHref: Record<NavKey, string> = {
  about: "/about",
  capabilities: "/capabilities",
  materials: "/materials",
  products: "/products",
  projects: "/projects",
  news: "/news",
  contact: "/contact",
};

/**
 * Trang thuộc nhóm "Về chúng tôi" (2026-11-11): menu con của mục Về chúng tôi ở header. Nguồn gốc và
 * Thị trường chưa quản trong CMS (chữ ở messages), noindex và chưa vào sitemap tới khi BFC cung cấp đủ nội dung.
 */
const allAboutPages = [
  { key: "story", href: "/about" },
  { key: "sustainability", href: "/sustainability" },
  { key: "markets", href: "/markets" },
] as const;

export type AboutPageKey = (typeof allAboutPages)[number]["key"];

/**
 * Trang tạm ẩn (2026-11-12): không hiện trong menu, vào thẳng đường dẫn thì 404. Code giữ nguyên;
 * mở lại thì bỏ đường dẫn khỏi đây.
 */
export const hiddenPaths: ReadonlySet<string> = new Set([
  "/sustainability",
  "/markets",
]);

export const aboutPages = allAboutPages.filter((p) => !hiddenPaths.has(p.href));

/** Trang pháp lý (2026-11-07): link cố định ở footer, nội dung trong CMS */
export const legalHref = {
  privacy: "/privacy",
  terms: "/terms",
} as const;

export type LegalKey = keyof typeof legalHref;

// Menu chính: materials và products có dropdown con
export const mainNav: {
  key: NavKey;
  children?: { slug: string; href: string }[];
}[] = [
  { key: "about" },
  { key: "capabilities" },
  {
    key: "materials",
    children: materialSlugs.map((slug) => ({
      slug,
      href: `${navHref.materials}#${slug}`,
    })),
  },
  {
    key: "products",
    children: categorySlugs.map((slug) => ({
      slug,
      href: catalogHref.category(slug),
    })),
  },
  // { key: "projects" } bỏ khỏi menu (2026-11-06) theo yêu cầu
  { key: "contact" },
];
