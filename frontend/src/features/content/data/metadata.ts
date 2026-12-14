import "server-only";
import type { Metadata } from "next";
import type { SubPage } from "@/data/pages/types";
import { pageLinks, withSeo, type LocalizedPath } from "@/lib/seo";

/**
 * Metadata trang con: SEO riêng nhập trong CMS (tab Quảng bá) → mô tả = đoạn dẫn đầu trang, tiêu đề = chữ
 * mặc định trong messages; ảnh chia sẻ riêng → ảnh chung ở Cài đặt. Bản tiếng Anh chưa dịch (đang hiện tiếng Việt) thì noindex.
 */
export async function subPageMetadata(
  page: SubPage,
  auto: { title: string; description: string },
  path: LocalizedPath,
  locale: string,
): Promise<Metadata> {
  return {
    ...withSeo(
      { title: auto.title, description: page.lede || auto.description },
      {
        ...page.seo,
        noindex: page.seo.noindex || page.isFallback,
      },
    ),
    ...(await pageLinks(path, locale, page.seo.ogImage)),
  };
}
