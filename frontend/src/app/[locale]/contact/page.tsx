import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageHeader } from "@/components/shared/page-header";
import { ContactSection, isPurpose, sanitizeModel } from "@/features/contact";
import { getContactPage } from "@/features/contact/server";
import { ContentBlocks } from "@/features/content";
import { subPageMetadata } from "@/features/content/server";

/*
 * Trang Liên hệ (2026-11-05; chữ từ CMS từ 2026-11-11): đầu trang (tên trang + mô tả) → form dọc (stone)
 * → thông tin liên hệ + bản đồ + mời thăm nhà máy (trắng) → section admin thêm (nếu có) → footer dùng chung.
 * ?purpose=quote|oem|visit|other chọn sẵn mục đích trong form.
 * ?model=<mã mẫu> (nút "Yêu cầu báo giá" ở trang chi tiết sản phẩm) điền sẵn ô Mã mẫu, đã làm sạch (sanitizeModel).
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const [page, t] = await Promise.all([
    getContactPage(locale),
    getTranslations({ locale, namespace: "ContactPage" }),
  ]);
  return subPageMetadata(
    page,
    { title: t("metaTitle"), description: t("metaDescription") },
    "/contact",
    locale,
  );
}

export default async function ContactPage({
  params,
  searchParams,
}: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { purpose, model } = await searchParams;
  const [page, tc] = await Promise.all([
    getContactPage(locale),
    getTranslations("Common"),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <PageHeader
          current={tc("nav.contact")}
          eyebrow={page.kicker || undefined}
          title={page.title}
          lede={page.lede || undefined}
        />
        <ContactSection
          defaultPurpose={isPurpose(purpose) ? purpose : "quote"}
          defaultModel={sanitizeModel(model)}
          visit={page.visit}
        />
        <ContentBlocks blocks={page.blocks} locale={locale} />
      </main>
      <SiteFooter crossKeys={["capabilities", "products", "materials"]} />
    </>
  );
}
