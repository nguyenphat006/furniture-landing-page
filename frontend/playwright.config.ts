import { defineConfig, devices } from "@playwright/test";

/*
 * Test khói (smoke) cho landing (13/11/2026): mở các trang chính, đổi ngôn ngữ, tìm kiếm, trang chi
 * tiết, form liên hệ, alt ảnh và JSON-LD. Không phụ thuộc nội dung cụ thể: chạy được với dữ liệu mẫu
 * (CI không có CMS) lẫn dữ liệu CMS thật.
 *
 * - Có E2E_BASE_URL (vd http://localhost:4000 khi đang chạy dev, :4200 bản QC): test thẳng vào đó.
 * - Không có: tự chạy `next start` ở cổng 3100 từ bản build sẵn (`npm run build` trước), như CI.
 */
const baseURL = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Dev server dựng trang lần đầu chậm, nên giới hạn số trang mở song song và nới thời gian chờ
  workers: process.env.CI ? 2 : 3,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: baseURL ?? "http://localhost:3100",
    trace: "retain-on-failure",
    // Trình duyệt tiếng Việt: trình duyệt tiếng Anh vào "/" được tự chuyển sang /en (dò ngôn ngữ)
    locale: "vi-VN",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: baseURL
    ? undefined
    : {
        command: "npx next start -p 3100",
        url: "http://localhost:3100",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
