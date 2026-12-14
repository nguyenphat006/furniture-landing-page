import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageHeader } from "@/components/shared/page-header";
import { getMaterials } from "@/data/catalog/materials";
import { ContentBlocks } from "@/features/content";
import { subPageMetadata } from "@/features/content/server";
import { MaterialsGrid } from "@/features/materials";
import { getMaterialsPage } from "@/features/materials/server";

/*
 * Trang Vật liệu (2026-11-05): đầu trang (tên trang + mô tả) → lưới thẻ vật liệu (stone) → section admin
 * thêm trong CMS (nếu có) → footer. Chữ đầu trang + SEO từ CMS (Trang → Vật liệu) từ 2026-11-11.
 * Nội dung vật liệu đọc từ CMS (mock khi chưa nối), xem data/catalog/materials.ts.
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const [page, t] = await Promise.all([
    getMaterialsPage(locale),
    getTranslations({ locale, namespace: "MaterialsPage" }),
  ]);
  return subPageMetadata(
    page,
    { title: t("metaTitle"), description: t("metaDescription") },
    "/materials",
    locale,
  );
}

export default async function MaterialsPage({
  params,
}: PageProps<"/[locale]/materials">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [page, tc, materials] = await Promise.all([
    getMaterialsPage(locale),
    getTranslations("Common"),
    getMaterials(locale),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <PageHeader
          current={tc("nav.materials")}
          eyebrow={page.kicker || undefined}
          title={page.title}
          lede={page.lede || undefined}
        />
        <MaterialsGrid materials={materials} />
        <ContentBlocks blocks={page.blocks} locale={locale} />
      </main>
      <SiteFooter crossKeys={["capabilities", "products", "contact"]} />
    </>
  );
}
