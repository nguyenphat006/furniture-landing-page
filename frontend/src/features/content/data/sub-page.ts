import "server-only";
import { fetchSubPage } from "@/data/pages/cms";
import type {
  PageBlock,
  SubPage,
  SubPageKey,
  VisitContent,
} from "@/data/pages/types";
import { cmsEnabled } from "@/lib/cms/client";

/*
 * Trang con (CHỈ phía server, 2026-11-11). Nguồn: CMS (Trang → <tên trang>) khi đặt CMS_API_URL; CMS
 * chưa có trang (chưa chạy import_pages) hoặc tắt CMS thì dùng mock dựng từ messages do từng module
 * truyền vào, đúng như trang trước khi nối CMS.
 */

export async function loadSubPage(
  key: SubPageKey,
  locale: string,
  mock: () => Promise<SubPage>,
): Promise<SubPage> {
  return (cmsEnabled() ? await fetchSubPage(key, locale) : null) ?? mock();
}

/** Mock của trang con: chỉ cần chữ đầu trang và section */
export function mockSubPage(page: {
  title: string;
  lede: string;
  blocks?: PageBlock[];
  visit?: VisitContent;
}): SubPage {
  return {
    title: page.title,
    kicker: "",
    lede: page.lede,
    visit: page.visit ?? null,
    isFallback: false,
    seo: { title: "", description: "", noindex: false, ogImage: null },
    blocks: page.blocks ?? [],
  };
}
