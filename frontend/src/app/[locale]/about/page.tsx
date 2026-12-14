import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageHeader } from "@/components/shared/page-header";
import { getAboutPage } from "@/features/about/server";
import { ContentBlocks } from "@/features/content";
import { subPageMetadata } from "@/features/content/server";

/*
 * Trang Về chúng tôi /about (2026-11-05; nội dung từ CMS từ 2026-11-11): đầu trang chung → các section
 * admin sắp (mặc định: ảnh nhà máy → câu chuyện + tóm tắt → lịch sử → con người → xuất khẩu) → footer.
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const [page, t] = await Promise.all([
    getAboutPage(locale),
    getTranslations({ locale, namespace: "AboutPage" }),
  ]);
  return subPageMetadata(
    page,
    { title: t("metaTitle"), description: t("metaDescription") },
    "/about",
    locale,
  );
}

export default async function AboutPage({
  params,
}: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [page, tc] = await Promise.all([
    getAboutPage(locale),
    getTranslations("Common"),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <PageHeader
          current={tc("nav.about")}
          eyebrow={page.kicker || undefined}
          title={page.title}
          lede={page.lede || undefined}
        />
        <ContentBlocks blocks={page.blocks} locale={locale} />
      </main>
      <SiteFooter crossKeys={["capabilities", "materials", "contact"]} />
    </>
  );
}
