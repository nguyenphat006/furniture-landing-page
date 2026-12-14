import "server-only";
import type { LegalKey } from "@/config/navigation";
import type {
  ContentPage,
  FaqContent,
  LegalPage,
  LegalSection,
  LinkTarget,
  PageBlock,
  SubPage,
  SubPageKey,
} from "@/data/pages/types";
import { codedSections, type CodedSection } from "./types";
import { routing } from "@/i18n/routing";
import { localePath } from "@/lib/seo";
import { cmsGet } from "@/lib/cms/client";
import { previewContent } from "@/lib/cms/preview";
import type { components } from "@/types/cms-schema";

/*
 * Trang nội dung từ CMS (GET /pages/<key>), đổi sang kiểu ContentPage của UI.
 * Section có sẵn mà frontend không biết (CMS mới hơn frontend) bị bỏ qua.
 */

type Schemas = components["schemas"];
type ApiBlock = Schemas["PageBlock"];

const isCoded = (s: string): s is CodedSection =>
  (codedSections as readonly string[]).includes(s);

function block(b: ApiBlock): PageBlock | null {
  switch (b.type) {
    case "hero":
      return {
        id: b.id,
        type: "hero",
        value: {
          slides: b.value.slides.map((s) => s.url),
          title: b.value.title,
          lede: b.value.lede,
          buttonLabel: b.value.button_label,
        },
      };
    case "intro":
      return {
        id: b.id,
        type: "intro",
        value: {
          heading: b.value.heading,
          quote: b.value.quote,
          body: b.value.body,
          buttonLabel: b.value.button_label,
        },
      };
    case "export":
      return {
        id: b.id,
        type: "export",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          markets: b.value.markets.map((m) => ({
            code: m.code,
            label: m.label ? [m.label[0], m.label[1]] : null,
            side: m.side,
            slides: m.slides.map((s) => ({
              image: s.image.url,
              title: s.title,
              description: s.description,
            })),
          })),
          stats: b.value.stats.map((s) => ({ value: s.value, label: s.label })),
        },
      };
    case "factory":
      return {
        id: b.id,
        type: "factory",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          lede: b.value.lede,
          image: b.value.image?.url ?? null,
          detailImage: b.value.detail_image?.url ?? null,
          points: [...b.value.points],
          buttonLabel: b.value.button_label,
        },
      };
    case "cta":
      return {
        id: b.id,
        type: "cta",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          image: b.value.image?.url ?? null,
          quoteLabel: b.value.quote_label,
          visitLabel: b.value.visit_label,
        },
      };
    case "faq":
      return { id: b.id, type: "faq", value: faqOf(b.value) };
    case "section":
      return isCoded(b.value.section)
        ? { id: b.id, type: "section", value: { section: b.value.section } }
        : null;
    case "banner":
      return {
        id: b.id,
        type: "banner",
        value: { image: b.value.image?.url ?? null },
      };
    case "story":
      return {
        id: b.id,
        type: "story",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          lead: b.value.lead,
          paragraphs: [...b.value.paragraphs],
          facts: b.value.facts.map((f) => ({ label: f.label, value: f.value })),
        },
      };
    case "history":
      return {
        id: b.id,
        type: "history",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          items: b.value.items.map((i) => ({
            year: i.year,
            title: i.title,
            desc: i.desc,
            image: i.image?.url ?? null,
          })),
        },
      };
    case "feature":
      return {
        id: b.id,
        type: "feature",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          paragraphs: [...b.value.paragraphs],
          image: b.value.image?.url ?? null,
          imageSide: b.value.image_side,
          buttonTarget: b.value.button_target as LinkTarget,
          buttonLabel: b.value.button_label,
        },
      };
    case "capacity":
      return {
        id: b.id,
        type: "capacity",
        value: {
          items: b.value.items.map((i) => ({
            value: i.value,
            sinceYear: i.since_year,
            label: i.label,
            desc: i.desc,
          })),
        },
      };
    case "workshops":
      return {
        id: b.id,
        type: "workshops",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          items: b.value.items.map((w) => ({
            receives: w.receives,
            name: w.name,
            summary: w.summary,
            ops: [...w.ops],
            images: w.images.map((img) => img.url),
            handoverTo: w.handover_to,
            handoverState: w.handover_state,
          })),
        },
      };
    case "surface":
      return {
        id: b.id,
        type: "surface",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          stages: b.value.stages.map((st) => ({
            name: st.name,
            desc: st.desc,
          })),
          result: b.value.result,
          image: b.value.image?.url ?? null,
          imageCaption: b.value.image_caption,
        },
      };
    case "quality":
      return {
        id: b.id,
        type: "quality",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          chips: [...b.value.chips],
          items: b.value.items.map((i) => ({
            name: i.name,
            desc: i.desc,
            image: i.image?.url ?? null,
          })),
        },
      };
    case "certifications":
      return {
        id: b.id,
        type: "certifications",
        value: { kicker: b.value.kicker, title: b.value.title },
      };
    case "oem":
      return {
        id: b.id,
        type: "oem",
        value: {
          kicker: b.value.kicker,
          title: b.value.title,
          buttonLabel: b.value.button_label,
          phases: b.value.phases.map((ph) => ({
            name: ph.name,
            image: ph.image?.url ?? null,
            steps: ph.steps.map((st) => ({
              name: st.name,
              desc: st.desc,
              owner: st.owner,
            })),
          })),
        },
      };
    default:
      return null;
  }
}

function faqOf(v: Schemas["FaqValue"]): FaqContent {
  return {
    kicker: v.kicker,
    title: v.title,
    note: v.note,
    buttonLabel: v.button_label,
    items: v.items.map((i) => ({ question: i.question, answer: i.answer })),
  };
}

/**
 * Section dùng chung ở vị trí cố định của trang chưa có trong CMS (GET /sections/<slot>), chọn ở
 * Cài đặt → Section trên trang. Chưa chọn / chưa xuất bản: null.
 */
export async function fetchFaqSlot(
  slot: "capabilities-faq",
  locale: string,
): Promise<FaqContent | null> {
  const data = await cmsGet<Schemas["SectionSlot"]>(`sections/${slot}`, {
    locale,
  });
  const faq = data?.body.find((b) => b.type === "faq");
  return faq && faq.type === "faq" ? faqOf(faq.value) : null;
}

export async function fetchPage(
  key: "home",
  locale: string,
): Promise<ContentPage | null> {
  const page = await getContentPage(key, locale);
  return page ? contentOf(page) : null;
}

function contentOf(page: Schemas["ContentPage"]): ContentPage {
  return {
    title: page.title,
    isFallback: page.is_fallback,
    seo: seoOf(page),
    blocks: page.body.map(block).filter((b): b is PageBlock => b !== null),
  };
}

/** Trang con (Về chúng tôi, Liên hệ, Sản phẩm...): đầu trang + section; CMS chưa có trang: null */
export async function fetchSubPage(
  key: SubPageKey,
  locale: string,
): Promise<SubPage | null> {
  const page = await getContentPage(key, locale);
  if (!page) return null;
  return {
    ...contentOf(page),
    // Bản dự phòng lưu trước 2026-11-11 chưa có các trường này
    kicker: page.kicker ?? "",
    lede: page.lede ?? "",
    visit: page.visit
      ? {
          kicker: page.visit.kicker,
          body: page.visit.body,
          buttonLabel: page.visit.button_label,
        }
      : null,
  };
}

/** Trang đã xuất bản, hoặc bản nháp khi admin đang xem trước đúng trang này */
async function getContentPage(
  key: string,
  locale: string,
): Promise<Schemas["ContentPage"] | null> {
  return (
    (await previewContent<Schemas["ContentPage"]>("page", key, locale)) ??
    cmsGet<Schemas["ContentPage"]>(`pages/${key}`, { locale })
  );
}

function seoOf(page: Schemas["ContentPage"]): ContentPage["seo"] {
  return {
    title: page.seo.title,
    description: page.seo.description,
    noindex: page.seo.noindex,
    ogImage: page.seo.og_image,
  };
}

/** Chữ thuần từ rich text (mô tả SEO): bỏ thẻ, giải vài thực thể HTML hay gặp */
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Link trong rich text: đường dẫn nội bộ admin tự gõ (vd "/privacy") thêm tiền tố ngôn ngữ đang xem
 * (link chọn trang trong CMS đã có sẵn tiền tố); link ra ngoài mở tab mới.
 */
export function localizeLinks(html: string, locale: string): string {
  return html.replace(/<a href="([^"]*)"/g, (tag, href: string) => {
    if (/^https?:\/\//i.test(href))
      return `<a href="${href}" target="_blank" rel="noopener noreferrer"`;
    const prefixed = routing.locales.some(
      (l) => href === `/${l}` || href.startsWith(`/${l}/`),
    );
    if (href.startsWith("/") && !href.startsWith("//") && !prefixed)
      return `<a href="${localePath(href, locale)}"`;
    return tag;
  });
}

/** Trang pháp lý (Chính sách bảo mật, Điều khoản): các mục tiêu đề + rich text */
export async function fetchLegalPage(
  key: LegalKey,
  locale: string,
): Promise<LegalPage | null> {
  const page = await getContentPage(key, locale);
  if (!page) return null;
  return {
    title: page.title,
    isFallback: page.is_fallback,
    updatedOn: page.updated_on,
    seo: seoOf(page),
    sections: page.body.flatMap((b): LegalSection[] =>
      b.type === "legal"
        ? [
            {
              id: b.id,
              heading: b.value.heading,
              html: localizeLinks(b.value.body, locale),
              text: plain(b.value.body),
            },
          ]
        : [],
    ),
  };
}
