import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageHeader } from "@/components/shared/page-header";
import { hiddenPaths, navHref } from "@/config/navigation";
import { ChecklistSection, ContentBlocks } from "@/features/content";
import { defaultCtaBlock, getHomePage } from "@/features/home/server";
import { MarketsList, type MarketsListContent } from "@/features/markets";
import { pageLinks } from "@/lib/seo";

/*
 * Trang Thị trường xuất khẩu /markets (2026-11-11), menu con của Về chúng tôi. Chưa quản trong CMS: chữ ở
 * messages MarketsPage. Đầu trang → bản đồ Xuất khẩu (đúng block của trang chủ, sửa ở Trang chủ trong CMS)
 * → từng thị trường: quy định khách hay hỏi + ô chờ kinh nghiệm của BFC → giao hàng → CTA.
 * Một trang chung cho mọi thị trường; cần chạy quảng cáo riêng từng nước thì mới tách trang con.
 * Còn ô "Chờ BFC cung cấp" thì noindex và chưa vào sitemap.
 */

const PATH = "/markets";

/** Thứ tự thị trường và cờ (public/flags); EU không có cờ riêng nên xếp cờ vài nước */
const MARKETS = [
  { key: "usa", flags: ["us"] },
  { key: "eu", flags: ["es", "nl", "de", "fr"] },
  { key: "uk", flags: ["gb"] },
  { key: "japan", flags: ["jp"] },
  { key: "australia", flags: ["au"] },
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "MarketsPage" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    robots: { index: false, follow: true },
    ...(await pageLinks(PATH, locale)),
  };
}

export default async function MarketsPage({
  params,
}: PageProps<"/[locale]/markets">) {
  if (hiddenPaths.has(PATH)) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tc, home] = await Promise.all([
    getTranslations("MarketsPage"),
    getTranslations("Common"),
    getHomePage(locale),
  ]);
  const exportBlock = home.blocks.filter((b) => b.type === "export");

  const list: MarketsListContent = {
    kicker: t("list.kicker"),
    title: t("list.title"),
    rulesLabel: t("list.rulesLabel"),
    note: t("list.note"),
    pending: t("list.pending"),
    items: MARKETS.map((m) => ({
      key: m.key,
      name: t(`list.items.${m.key}.name`),
      flags: [...m.flags],
      rules: t.raw(`list.items.${m.key}.rules`) as {
        name: string;
        desc: string;
      }[],
    })),
  };

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <PageHeader
          current={tc("menu.about.markets")}
          parents={[{ label: tc("nav.about"), href: navHref.about }]}
          title={t("title")}
          lede={t("lede")}
        />
        <ContentBlocks blocks={exportBlock} locale={locale} />
        <MarketsList content={list} />
        <ChecklistSection
          tone="stone"
          kicker={t("shipping.kicker")}
          title={t("shipping.title")}
          items={t.raw("shipping.points") as string[]}
          pending={t("shipping.pending")}
        />
        <ContentBlocks blocks={[defaultCtaBlock()]} locale={locale} />
      </main>
      <SiteFooter crossKeys={["about", "capabilities", "contact"]} />
    </>
  );
}
