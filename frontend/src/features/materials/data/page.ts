import "server-only";
import { cache } from "react";
import { getTranslations } from "next-intl/server";
import type { SubPage } from "@/data/pages/types";
import { loadSubPage, mockSubPage } from "@/features/content/server";

/*
 * Trang Vật liệu (CHỈ phía server, 2026-11-11): CMS (Trang → Vật liệu) hoặc mock từ messages.
 * Lưới vật liệu vẫn lấy từ catalog; CMS quản chữ đầu trang, SEO và section thêm dưới lưới.
 */

async function mockMaterials(locale: string): Promise<SubPage> {
  const t = await getTranslations({ locale, namespace: "MaterialsPage.hero" });
  return mockSubPage({ title: t("title"), lede: t("lede") });
}

export const getMaterialsPage = cache((locale: string): Promise<SubPage> =>
  loadSubPage("materials", locale, () => mockMaterials(locale)),
);
