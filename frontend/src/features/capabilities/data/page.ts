import "server-only";
import { cache } from "react";
import { getMessages, getTranslations } from "next-intl/server";
import { cmsEnabled } from "@/lib/cms/client";
import { fetchFaqSlot } from "@/data/pages/cms";
import type { FaqContent, SubPage } from "@/data/pages/types";
import { loadSubPage, mockSubPage } from "@/features/content/server";
import { capabilitiesBlocks } from "./defaults";

/*
 * FAQ trang Năng lực (CHỈ phía server, 2026-11-09). Nguồn: Section dùng chung chọn ở CMS → Cài đặt →
 * Section trên trang. Tắt CMS, chưa chọn hoặc chưa xuất bản thì dùng câu hỏi mặc định trong messages.
 * (2026-11-11) Cả trang Năng lực vào CMS (Trang → Năng lực): FAQ là một section trong trang. FAQ ở
 * Cài đặt → Section trên trang chỉ còn dùng cho mock khi CMS chưa có trang Năng lực.
 */

const MOCK_ITEMS = ["moq", "sample", "drawing", "inspection"] as const;

async function mockFaq(locale: string): Promise<FaqContent> {
  const t = await getTranslations({
    locale,
    namespace: "CapabilitiesPage.faq",
  });
  return {
    kicker: t("kicker"),
    title: t("title"),
    note: t("more"),
    buttonLabel: "",
    items: MOCK_ITEMS.map((k) => ({
      question: t(`items.${k}.q`),
      answer: t(`items.${k}.a`),
    })),
  };
}

export const getCapabilitiesFaq = cache(
  async (locale: string): Promise<FaqContent> =>
    (cmsEnabled() ? await fetchFaqSlot("capabilities-faq", locale) : null) ??
    mockFaq(locale),
);

async function mockCapabilities(locale: string): Promise<SubPage> {
  const [messages, faq] = await Promise.all([
    getMessages({ locale }),
    getCapabilitiesFaq(locale),
  ]);
  const m = messages.CapabilitiesPage;
  return mockSubPage({
    title: m.hero.title,
    lede: m.hero.lede,
    blocks: [
      ...capabilitiesBlocks(m, locale),
      { id: "mock-faq", type: "faq", value: faq },
    ],
  });
}

export const getCapabilitiesPage = cache((locale: string): Promise<SubPage> =>
  loadSubPage("capabilities", locale, () => mockCapabilities(locale)),
);
