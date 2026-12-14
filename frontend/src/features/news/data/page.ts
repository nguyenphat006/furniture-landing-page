import "server-only";
import { cache } from "react";
import { getTranslations } from "next-intl/server";
import type { SubPage } from "@/data/pages/types";
import { loadSubPage, mockSubPage } from "@/features/content/server";

/*
 * Trang danh sách tin "Cuộc sống tại BFC" (CHỈ phía server, 2026-11-11): CMS (Trang → Tin tức) hoặc mock
 * từ messages. Bài viết vẫn lấy từ mục Tin tức; CMS quản chữ đầu trang, SEO và section thêm dưới danh sách.
 */

async function mockNews(locale: string): Promise<SubPage> {
  const t = await getTranslations({ locale, namespace: "News" });
  return mockSubPage({ title: t("title"), lede: t("lede") });
}

export const getNewsListPage = cache((locale: string): Promise<SubPage> =>
  loadSubPage("news", locale, () => mockNews(locale)),
);
