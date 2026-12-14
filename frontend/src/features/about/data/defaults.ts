/*
 * Ảnh và thứ tự section mặc định của trang Về chúng tôi khi chưa có CMS (mock), đồng thời là nguồn để
 * backend/scripts/export_frontend_mock.mjs sinh nội dung ban đầu cho CMS (`import_pages`, 2026-11-11).
 * Có CMS thì chữ, ảnh, thứ tự section do admin quyết định (Trang → Về chúng tôi).
 */

export const aboutImages = {
  banner: "/Assets/Slideshow_1_1.png",
  people: "/Assets/Slideshow_1_3.jpg",
  export: "/Assets/Landing.jpg",
  /** Ảnh từng mốc Hành trình phát triển, theo thứ tự messages AboutPage.history.items */
  history: [
    "/Assets/Company_Gate.png",
    "/Assets/Slideshow_Alu_6.jpg",
    "/Assets/Slideshow_Alu_3.JPG",
    "/Assets/Landing.jpg",
  ],
};

/** Khoá bảng tóm tắt trong messages AboutPage.story.facts, theo thứ tự hiện */
export const aboutFacts = [
  "founded",
  "location",
  "area",
  "employees",
  "workshops",
] as const;
