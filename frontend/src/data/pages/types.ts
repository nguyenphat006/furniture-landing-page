import type { PageSeo } from "@/lib/seo";

/*
 * Nội dung trang (Trang chủ...) dùng chung cho UI, nguồn CMS (apps/pages) hoặc mock từ messages.
 * Thân trang là danh sách block theo thứ tự admin sắp; section dùng chung đã được CMS thay bằng
 * block bên trong nên UI không phân biệt. Chuỗi rỗng ở nhãn nút = dùng nhãn mặc định trong messages.
 * Ảnh là URL CMS hoặc đường dẫn trong public (/Assets/...).
 */

/**
 * Section lấy nội dung từ catalog (chữ tiêu đề trong messages), khớp CODED_SECTIONS phía backend.
 * Admin chỉ đặt vị trí; nội dung sửa ở Sản phẩm → Nhóm / Chất liệu.
 */
export const codedSections = ["products", "materials", "news"] as const;
export type CodedSection = (typeof codedSections)[number];

/** Badge nằm bên trái (L, mép phải badge chạm điểm neo), bên phải (R) hoặc canh giữa (C) điểm neo */
export type LabelSide = "L" | "R" | "C";

/** Một nước trên bản đồ: label là điểm neo badge (đơn vị bản đồ), null = ngay tại nước */
/** Một slide khung giới thiệu của cờ: ảnh kèm tiêu đề + mô tả riêng */
export type ExportSlide = { image: string; title: string; description: string };

export type ExportMarket = {
  code: string;
  label: [number, number] | null;
  side: LabelSide;
  /** Khung giới thiệu khi rê / bấm vào cờ (12/11): ảnh + mô tả dự án, sản phẩm đã xuất sang nước này */
  slides?: ExportSlide[];
};

export type HeroContent = {
  slides: string[];
  /** Xuống dòng = ngắt dòng ở màn hình lớn */
  title: string;
  lede: string;
  buttonLabel: string;
};

export type IntroContent = {
  /** Tiêu đề ẩn (sr-only) */
  heading: string;
  quote: string;
  body: string;
  buttonLabel: string;
};

export type ExportContent = {
  kicker: string;
  title: string;
  /** Nước tô trên bản đồ (mã ISO3) và vị trí cờ */
  markets: ExportMarket[];
  stats: { value: string; label: string }[];
};

export type FactoryContent = {
  kicker: string;
  title: string;
  lede: string;
  image: string | null;
  detailImage: string | null;
  points: string[];
  buttonLabel: string;
};

export type CtaContent = {
  kicker: string;
  title: string;
  image: string | null;
  quoteLabel: string;
  visitLabel: string;
};

/** Câu hỏi thường gặp (Section dùng chung trong CMS, 2026-11-09) */
export type FaqContent = {
  kicker: string;
  title: string;
  /** Dòng dưới tiêu đề, rỗng = ẩn */
  note: string;
  buttonLabel: string;
  items: { question: string; answer: string }[];
};

/** Ảnh lớn hết khung (Về chúng tôi) */
export type BannerContent = { image: string | null };

/** Câu chuyện: đoạn dẫn + các đoạn văn, cột phải là bảng tóm tắt (Về chúng tôi) */
export type StoryContent = {
  kicker: string;
  title: string;
  lead: string;
  paragraphs: string[];
  facts: { label: string; value: string }[];
};

/** Lịch sử: timeline ngang theo năm */
export type HistoryContent = {
  kicker: string;
  title: string;
  /** image: ảnh mốc (tuỳ chọn), null = không có */
  items: { year: string; title: string; desc: string; image: string | null }[];
};

/** Trang đích của nút trong block (đường dẫn cố định của web); "" = không có nút */
export type LinkTarget =
  "" | "products" | "materials" | "capabilities" | "about" | "news" | "contact";

/** Ảnh + chữ, ảnh trái hoặc phải, nút tuỳ chọn */
export type FeatureContent = {
  kicker: string;
  title: string;
  paragraphs: string[];
  image: string | null;
  imageSide: "left" | "right";
  buttonTarget: LinkTarget;
  buttonLabel: string;
};

/* Section trang Năng lực (2026-11-11). Ảnh: URL từ CMS hoặc đường dẫn /Assets trong mock */

/** Dải con số nền xanh; sinceYear có giá trị thì số = số năm tới nay, value là phần sau số ("+") */
export type CapacityContent = {
  items: {
    value: string;
    sinceYear: number | null;
    label: string;
    desc: string;
  }[];
};

export type WorkshopItem = {
  receives: string;
  name: string;
  summary: string;
  ops: string[];
  images: string[];
  handoverTo: string;
  handoverState: string;
};

export type WorkshopsContent = {
  kicker: string;
  title: string;
  items: WorkshopItem[];
};

export type SurfaceContent = {
  kicker: string;
  title: string;
  stages: { name: string; desc: string }[];
  result: string;
  image: string | null;
  imageCaption: string;
};

export type QualityContent = {
  kicker: string;
  title: string;
  chips: string[];
  items: { name: string; desc: string; image: string | null }[];
};

export type CertificationsContent = { kicker: string; title: string };

export type OemOwner = "you" | "bfc";

export type OemContent = {
  kicker: string;
  title: string;
  /** Rỗng = nhãn mặc định trong messages */
  buttonLabel: string;
  phases: {
    name: string;
    image: string | null;
    steps: { name: string; desc: string; owner: OemOwner }[];
  }[];
};

export type PageBlock =
  | { id: string; type: "hero"; value: HeroContent }
  | { id: string; type: "intro"; value: IntroContent }
  | { id: string; type: "export"; value: ExportContent }
  | { id: string; type: "factory"; value: FactoryContent }
  | { id: string; type: "cta"; value: CtaContent }
  | { id: string; type: "faq"; value: FaqContent }
  | { id: string; type: "section"; value: { section: CodedSection } }
  | { id: string; type: "banner"; value: BannerContent }
  | { id: string; type: "story"; value: StoryContent }
  | { id: string; type: "history"; value: HistoryContent }
  | { id: string; type: "feature"; value: FeatureContent }
  | { id: string; type: "capacity"; value: CapacityContent }
  | { id: string; type: "workshops"; value: WorkshopsContent }
  | { id: string; type: "surface"; value: SurfaceContent }
  | { id: string; type: "quality"; value: QualityContent }
  | { id: string; type: "certifications"; value: CertificationsContent }
  | { id: string; type: "oem"; value: OemContent };

/** Một mục của trang pháp lý: html là rich text từ CMS, text là bản chữ thuần (mô tả SEO) */
export type LegalSection = {
  id: string;
  heading: string;
  html: string;
  text: string;
};

export type LegalPage = {
  title: string;
  isFallback: boolean;
  /** Ngày cập nhật dạng YYYY-MM-DD, null = không hiện */
  updatedOn: string | null;
  seo: PageSeo & { ogImage: string | null };
  sections: LegalSection[];
};

export type ContentPage = {
  title: string;
  /** Chưa có bản dịch: đang hiện bản tiếng Việt, gắn noindex (docs/adr/0003 phía backend) */
  isFallback: boolean;
  seo: PageSeo & { ogImage: string | null };
  blocks: PageBlock[];
};

/** Trang con có đường dẫn cố định (2026-11-11): Về chúng tôi, Năng lực, Liên hệ, Sản phẩm, Vật liệu, Tin tức */
export const subPageKeys = [
  "about",
  "capabilities",
  "contact",
  "products",
  "materials",
  "news",
] as const;
export type SubPageKey = (typeof subPageKeys)[number];

/** Ô thăm nhà máy cạnh form liên hệ; chuỗi rỗng = chữ mặc định trong messages */
export type VisitContent = {
  kicker: string;
  body: string;
  buttonLabel: string;
};

export type SubPage = ContentPage & {
  /** Đầu trang: tên trang (H1) = title, dòng nhỏ phía trên (thường rỗng), đoạn dẫn */
  kicker: string;
  lede: string;
  /** Chỉ trang Liên hệ */
  visit: VisitContent | null;
};
