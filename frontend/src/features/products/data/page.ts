import "server-only";
import { cache } from "react";
import { getTranslations } from "next-intl/server";
import type { SubPage } from "@/data/pages/types";
import { loadSubPage, mockSubPage } from "@/features/content/server";
import { defaultCtaBlock } from "@/features/home/server";

/*
 * Trang Sản phẩm (CHỈ phía server, 2026-11-11): CMS (Trang → Sản phẩm) hoặc mock từ messages.
 * Danh sách sản phẩm vẫn lấy từ catalog; CMS quản chữ đầu trang, SEO và section dưới danh sách (mặc định CTA).
 */

async function mockProducts(locale: string): Promise<SubPage> {
  const t = await getTranslations({ locale, namespace: "ProductsPage.hero" });
  return mockSubPage({
    title: t("title"),
    lede: t("lede"),
    blocks: [defaultCtaBlock()],
  });
}

export const getProductsPage = cache((locale: string): Promise<SubPage> =>
  loadSubPage("products", locale, () => mockProducts(locale)),
);
