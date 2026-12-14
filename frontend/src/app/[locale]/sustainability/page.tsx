import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageHeader } from "@/components/shared/page-header";
import { hiddenPaths, navHref } from "@/config/navigation";
import type { PageBlock } from "@/data/pages/types";
import { ChecklistSection, ContentBlocks } from "@/features/content";
import { defaultCtaBlock } from "@/features/home/server";
import {
  SourcingChain,
  type SourcingChainContent,
} from "@/features/sustainability";
import { pageLinks } from "@/lib/seo";

/*
 * Trang Nguồn gốc & bền vững /sustainability (2026-11-11), menu con của Về chúng tôi. Chưa quản trong CMS:
 * chữ ở messages SustainabilityPage, section dùng lại bộ vẽ block của trang con.
 * Đầu trang → ảnh gỗ teak + chữ → chuỗi rừng trồng đến container → chứng nhận (danh sách chung
 * data/certifications) → giấy tờ đi kèm đơn hàng → tại nhà máy → CTA.
 * Chỉ ghi điều đã có trên web (teak FSC rừng trồng Costa Rica / Brazil, quy trình xưởng, QC); phần còn lại
 * là ô "Chờ BFC cung cấp". Còn ô chờ thì noindex và chưa vào sitemap.
 */

const PATH = "/sustainability";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "SustainabilityPage" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    robots: { index: false, follow: true },
    ...(await pageLinks(PATH, locale)),
  };
}

export default async function SustainabilityPage({
  params,
}: PageProps<"/[locale]/sustainability">) {
  if (hiddenPaths.has(PATH)) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tc] = await Promise.all([
    getTranslations("SustainabilityPage"),
    getTranslations("Common"),
  ]);

  const top: PageBlock[] = [
    {
      id: "teak",
      type: "feature",
      value: {
        kicker: t("teak.kicker"),
        title: t("teak.title"),
        paragraphs: t.raw("teak.body") as string[],
        image: "/Assets/Slideshow_Teak_6.png",
        imageSide: "left",
        buttonTarget: "materials",
        buttonLabel: "",
      },
    },
  ];
  const certs: PageBlock[] = [
    {
      id: "certs",
      type: "certifications",
      value: { kicker: t("certs.kicker"), title: t("certs.title") },
    },
  ];

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <PageHeader
          current={tc("menu.about.sustainability")}
          parents={[{ label: tc("nav.about"), href: navHref.about }]}
          title={t("title")}
          lede={t("lede")}
        />
        <ContentBlocks blocks={top} locale={locale} />
        <SourcingChain content={t.raw("chain") as SourcingChainContent} />
        <ContentBlocks blocks={certs} locale={locale} />
        <ChecklistSection
          tone="stone"
          kicker={t("documents.kicker")}
          title={t("documents.title")}
          lede={t("documents.lede")}
          items={t.raw("documents.items") as string[]}
          pending={t("documents.pending")}
        />
        <ChecklistSection
          kicker={t("factory.kicker")}
          title={t("factory.title")}
          pending={t("factory.pending")}
        />
        <ContentBlocks blocks={[defaultCtaBlock()]} locale={locale} />
      </main>
      <SiteFooter crossKeys={["about", "capabilities", "contact"]} />
    </>
  );
}
