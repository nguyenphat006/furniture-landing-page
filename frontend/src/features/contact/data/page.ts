import "server-only";
import { cache } from "react";
import { getTranslations } from "next-intl/server";
import type { SubPage } from "@/data/pages/types";
import { loadSubPage, mockSubPage } from "@/features/content/server";

/*
 * Trang Liên hệ (CHỈ phía server, 2026-11-11): CMS (Trang → Liên hệ) hoặc mock dựng từ messages.
 * Form và kênh liên hệ vẫn cố định trong code; CMS quản chữ đầu trang, ô thăm nhà máy, SEO và các
 * section thêm phía dưới.
 */

async function mockContact(locale: string): Promise<SubPage> {
  const t = await getTranslations({ locale, namespace: "ContactPage.hero" });
  return mockSubPage({ title: t("title"), lede: t("lede") });
}

export const getContactPage = cache((locale: string): Promise<SubPage> =>
  loadSubPage("contact", locale, () => mockContact(locale)),
);
