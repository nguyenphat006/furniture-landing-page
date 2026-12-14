import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageHeader } from "@/components/shared/page-header";
import { Container, Section } from "@/components/shared/section";
import { getProducts } from "@/data/catalog/products";
import { ContentBlocks } from "@/features/content";
import { subPageMetadata } from "@/features/content/server";
import { ProductBrowser, ProductGrid } from "@/features/products";
import { getProductsPage } from "@/features/products/server";

/*
 * Trang Sản phẩm /products (2026-11-06): đầu trang chung → TẤT CẢ sản phẩm (ProductBrowser facet="category":
 * lọc Nhóm + Chất liệu, phân trang, xem lưới 5 cột / danh sách) → section admin sắp trong CMS (mặc định
 * CTA báo giá) → footer. Chữ đầu trang + SEO từ CMS (Trang → Sản phẩm) từ 2026-11-11.
 * (2026-11-06) Bản đầu là lưới 6 nhóm, người dùng muốn hiện thẳng sản phẩm; lưới nhóm chuyển vào
 * @/components/archive/products/category-grid.tsx.
 * Trang nhóm /products/<nhóm> và chi tiết /products/<nhóm>/<slug> nằm trong [category].
 * (2026-11-06) Bỏ heading section "Mẫu tham khảo" theo yêu cầu: danh sách nằm ngay dưới đầu trang.
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const [page, t] = await Promise.all([
    getProductsPage(locale),
    getTranslations({ locale, namespace: "ProductsPage" }),
  ]);
  return subPageMetadata(
    page,
    { title: t("metaTitle"), description: t("metaDescription") },
    "/products",
    locale,
  );
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [page, tc, products] = await Promise.all([
    getProductsPage(locale),
    getTranslations("Common"),
    getProducts(locale),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <PageHeader
          current={tc("nav.products")}
          eyebrow={page.kicker || undefined}
          title={page.title}
          lede={page.lede || undefined}
        />
        <Section id="models" className="pt-0 lg:pt-0">
          <Container>
            <Suspense
              fallback={<ProductGrid products={products.slice(0, 12)} />}
            >
              <ProductBrowser products={products} facet="category" />
            </Suspense>
          </Container>
        </Section>
        <ContentBlocks blocks={page.blocks} locale={locale} />
      </main>
      <SiteFooter crossKeys={["capabilities", "materials", "contact"]} />
    </>
  );
}
