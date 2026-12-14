import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageHeader } from "@/components/shared/page-header";
import { getCapabilitiesPage } from "@/features/capabilities/server";
import { ContentBlocks } from "@/features/content";
import { subPageMetadata } from "@/features/content/server";

/*
 * Trang Năng lực /capabilities. Bỏ hero ảnh nền (2026-11-04), dùng đầu trang gọn như các site tham khảo.
 * (2026-11-11) Toàn bộ section từ CMS (Trang → Năng lực), admin sửa chữ, ảnh, thứ tự. Mặc định:
 * dải con số → 6 xưởng → xử lý bề mặt → QC → chứng nhận → quy trình OEM → FAQ.
 * Section đang ẩn nằm ở @/components/archive/capabilities (xem README trong đó).
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const [page, t] = await Promise.all([
    getCapabilitiesPage(locale),
    getTranslations({ locale, namespace: "CapabilitiesPage" }),
  ]);
  return subPageMetadata(
    page,
    { title: t("metaTitle"), description: t("metaDescription") },
    "/capabilities",
    locale,
  );
}

export default async function CapabilitiesPage({
  params,
}: PageProps<"/[locale]/capabilities">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [page, tc] = await Promise.all([
    getCapabilitiesPage(locale),
    getTranslations("Common"),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <PageHeader
          current={tc("nav.capabilities")}
          eyebrow={page.kicker || undefined}
          title={page.title}
          lede={page.lede || undefined}
        />
        <ContentBlocks blocks={page.blocks} locale={locale} />
      </main>
      <SiteFooter crossKeys={["materials", "products", "contact"]} />
    </>
  );
}
