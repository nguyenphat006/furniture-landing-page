import "server-only";
import { cache } from "react";
import { getTranslations } from "next-intl/server";
import type { PageBlock, SubPage } from "@/data/pages/types";
import { loadSubPage, mockSubPage } from "@/features/content/server";
import { aboutFacts, aboutImages } from "./defaults";

/*
 * Trang Về chúng tôi (CHỈ phía server, 2026-11-11): CMS (Trang → Về chúng tôi) hoặc mock dựng từ
 * messages với đúng bố cục trước khi nối CMS: ảnh nhà máy, câu chuyện, lịch sử, con người, xuất khẩu.
 */

async function mockAbout(locale: string): Promise<SubPage> {
  const t = await getTranslations({ locale, namespace: "AboutPage" });
  const paras = (key: string) => t.raw(key) as string[];
  const blocks: PageBlock[] = [
    { id: "mock-banner", type: "banner", value: { image: aboutImages.banner } },
    {
      id: "mock-story",
      type: "story",
      value: {
        kicker: t("story.kicker"),
        title: t("story.title"),
        lead: t("story.lead"),
        paragraphs: paras("story.paragraphs"),
        facts: aboutFacts.map((f) => ({
          label: t(`story.facts.${f}.label`),
          value: t(`story.facts.${f}.value`),
        })),
      },
    },
    {
      id: "mock-history",
      type: "history",
      value: {
        kicker: t("history.kicker"),
        title: t("history.title"),
        items: (
          t.raw("history.items") as {
            year: string;
            title: string;
            desc: string;
          }[]
        ).map((m, i) => ({ ...m, image: aboutImages.history[i] ?? null })),
      },
    },
    {
      id: "mock-people",
      type: "feature",
      value: {
        kicker: t("people.kicker"),
        title: t("people.title"),
        paragraphs: paras("people.body"),
        image: aboutImages.people,
        imageSide: "left",
        buttonTarget: "",
        buttonLabel: "",
      },
    },
    {
      id: "mock-export",
      type: "feature",
      value: {
        kicker: t("export.kicker"),
        title: t("export.title"),
        paragraphs: paras("export.body"),
        image: aboutImages.export,
        imageSide: "right",
        buttonTarget: "capabilities",
        buttonLabel: t("export.cta"),
      },
    },
  ];
  return mockSubPage({ title: t("hero.title"), lede: t("hero.lede"), blocks });
}

export const getAboutPage = cache((locale: string): Promise<SubPage> =>
  loadSubPage("about", locale, () => mockAbout(locale)),
);
