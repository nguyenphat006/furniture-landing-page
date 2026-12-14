import { expect, test, type Page } from "@playwright/test";

/** Lỗi JavaScript chưa bắt trên trang (không tính cảnh báo console của bản dev) */
function trackPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

/** Các khối JSON-LD trên trang, đã parse */
async function jsonLd(page: Page): Promise<Record<string, unknown>[]> {
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  return blocks.map((text) => JSON.parse(text) as Record<string, unknown>);
}

const types = (blocks: Record<string, unknown>[]) =>
  blocks.map((b) => b["@type"]);

// CI build không có CMS (E2E_NO_CMS=1): trang chỉ có nội dung trong CMS (Chính sách, Điều khoản) trả 404
const noCms = process.env.E2E_NO_CMS === "1";

const PAGES: { path: string; lang: string; cmsOnly?: boolean }[] = [
  { path: "/", lang: "vi" },
  { path: "/about", lang: "vi" },
  { path: "/capabilities", lang: "vi" },
  { path: "/products", lang: "vi" },
  { path: "/materials", lang: "vi" },
  { path: "/news", lang: "vi" },
  { path: "/contact", lang: "vi" },
  { path: "/privacy", lang: "vi", cmsOnly: true },
  { path: "/terms", lang: "vi", cmsOnly: true },
  { path: "/en", lang: "en" },
  { path: "/en/products", lang: "en" },
  { path: "/en/about", lang: "en" },
];

for (const { path, lang, cmsOnly } of PAGES) {
  test(`trang ${path} mở được, đúng ngôn ngữ, một h1, không lỗi JS`, async ({
    page,
  }) => {
    test.skip(noCms && !!cmsOnly, "Trang chỉ có nội dung trong CMS");
    const errors = trackPageErrors(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    // Ảnh nào cũng phải có thuộc tính alt (rỗng chỉ khi trang trí)
    await expect(page.locator("main img:not([alt])")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test("trang đang ẩn trả 404", async ({ page }) => {
  for (const path of ["/sustainability", "/markets"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
});

test("đổi ngôn ngữ giữ nguyên trang", async ({ page }) => {
  await page.goto("/about");
  await page
    .getByRole("button", { name: /^Ngôn ngữ:/ })
    .first()
    .click();
  await page.locator('[role="menu"] a[lang="en"]').click();
  await expect(page).toHaveURL(/\/en\/about$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("trang chi tiết sản phẩm: ảnh có alt, JSON-LD Product và breadcrumb", async ({
  page,
}) => {
  const errors = trackPageErrors(page);
  await page.goto("/products");
  const card = page.locator('main a[href^="/products/"][href*="/"]').filter({
    has: page.locator("h3"),
  });
  const href = await card.first().getAttribute("href");
  expect(href).toMatch(/^\/products\/[^/]+\/[^/]+$/);
  const name = (await card.first().locator("h3").textContent())?.trim();
  // Ảnh thẻ sản phẩm mang tên sản phẩm
  await expect(card.first().locator("img")).toHaveAttribute("alt", name!);

  await page.goto(href!);
  await expect(page.locator("h1")).toHaveText(name!);
  const gallery = page.getByRole("group").locator("img").first();
  await expect(gallery).toHaveAttribute("alt", name!);

  const blocks = await jsonLd(page);
  expect(types(blocks)).toEqual(
    expect.arrayContaining(["Product", "BreadcrumbList"]),
  );
  const product = blocks.find((b) => b["@type"] === "Product")!;
  expect(product.name).toBe(name);
  const crumbs = blocks.find((b) => b["@type"] === "BreadcrumbList")!;
  const items = crumbs.itemListElement as { name: string }[];
  expect(items.at(-1)?.name).toBe(name);
  expect(errors).toEqual([]);
});

test("trang bài tin: JSON-LD NewsArticle và breadcrumb", async ({ page }) => {
  await page.goto("/news");
  const href = await page
    .locator('main a[href^="/news/"]')
    .first()
    .getAttribute("href");
  expect(href).toBeTruthy();
  await page.goto(href!);
  await expect(page.locator("h1")).toHaveCount(1);
  expect(types(await jsonLd(page))).toEqual(
    expect.arrayContaining(["NewsArticle", "BreadcrumbList"]),
  );
});

test("trang chi tiết vật liệu mở được", async ({ page }) => {
  await page.goto("/materials");
  const href = await page
    .locator('main a[href^="/materials/"]')
    .first()
    .getAttribute("href");
  expect(href).toBeTruthy();
  const response = await page.goto(href!);
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
});

test("tìm kiếm ra sản phẩm theo tên", async ({ page }) => {
  await page.goto("/products");
  const name = (
    await page.locator('main a[href^="/products/"] h3').first().textContent()
  )?.trim();
  const word = name!.split(/\s+/)[0];
  await page.goto(`/search?q=${encodeURIComponent(word)}`);
  await expect(page.locator("h1")).toContainText(word);
  await expect(
    page.locator('main a[href^="/products/"]').first(),
  ).toBeVisible();
});

test("form liên hệ có đủ ô bắt buộc và nút gửi", async ({ page }) => {
  // Không bấm gửi: gửi thật sẽ tạo liên hệ trong CMS
  await page.goto("/contact");
  for (const field of ["name", "email", "message"]) {
    await expect(page.locator(`form [name="${field}"]`)).toBeVisible();
  }
  await expect(page.locator('form input[type="file"]')).toHaveCount(1);
  await expect(page.locator('form button[type="submit"]')).toBeEnabled();
});
