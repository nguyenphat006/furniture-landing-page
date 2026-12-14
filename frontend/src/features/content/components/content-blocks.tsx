import { getMaterials } from "@/data/catalog/materials";
import { getTaxonomy } from "@/data/catalog/taxonomy-source";
import { getLatestNews } from "@/data/news";
import type { PageBlock } from "@/data/pages/types";
import { HistoryTimeline, StorySection } from "@/features/about";
import {
  CapacityBand,
  CertificationsSection,
  FaqSection,
  OemProcessSection,
  QualitySection,
  SurfaceFinishSection,
  WorkshopsScroll,
} from "@/features/capabilities";
import {
  CtaSection,
  ExportSection,
  FactorySection,
  IntroSection,
  MaterialsShowcaseSection,
  ProductsSection,
} from "@/features/home";
import { NewsSection } from "@/features/news";
import { BannerSection } from "./banner-section";
import { FeatureSection } from "./feature-section";

/*
 * Vẽ các section của trang con theo danh sách block (thứ tự admin sắp trong CMS, hoặc mock), 2026-11-11.
 * Mỗi block là đúng một section có sẵn của web: admin đổi chữ, ảnh, thứ tự, thêm / bỏ section; bố cục và
 * design system giữ nguyên. Section lấy từ catalog / tin tức chỉ tải dữ liệu khi trang có section đó.
 */
export async function ContentBlocks({
  blocks,
  locale,
}: {
  blocks: PageBlock[];
  locale: string;
}) {
  const coded = new Set(
    blocks.flatMap((b) => (b.type === "section" ? [b.value.section] : [])),
  );
  const [taxonomy, materials, news] = await Promise.all([
    coded.has("products") ? getTaxonomy(locale) : null,
    coded.has("materials") ? getMaterials(locale) : null,
    coded.has("news") ? getLatestNews(locale, 4) : null,
  ]);

  return blocks.map((block, i) => {
    switch (block.type) {
      case "banner":
        return (
          <BannerSection
            key={block.id}
            content={block.value}
            priority={i === 0}
          />
        );
      case "story":
        return <StorySection key={block.id} content={block.value} />;
      case "history":
        return <HistoryTimeline key={block.id} content={block.value} />;
      case "feature":
        return (
          <FeatureSection
            key={block.id}
            content={block.value}
            tight={blocks[i - 1]?.type === "feature"}
          />
        );
      case "intro":
        return <IntroSection key={block.id} content={block.value} />;
      case "export":
        return <ExportSection key={block.id} content={block.value} />;
      case "factory":
        return <FactorySection key={block.id} content={block.value} />;
      case "cta":
        return <CtaSection key={block.id} content={block.value} />;
      case "faq":
        return <FaqSection key={block.id} content={block.value} />;
      case "capacity":
        return <CapacityBand key={block.id} content={block.value} />;
      case "workshops":
        return <WorkshopsScroll key={block.id} content={block.value} />;
      case "surface":
        return <SurfaceFinishSection key={block.id} content={block.value} />;
      case "quality":
        return <QualitySection key={block.id} content={block.value} />;
      case "certifications":
        return <CertificationsSection key={block.id} content={block.value} />;
      case "oem":
        return <OemProcessSection key={block.id} content={block.value} />;
      case "section":
        switch (block.value.section) {
          case "products":
            return taxonomy ? (
              <ProductsSection
                key={block.id}
                categories={taxonomy.categories}
              />
            ) : null;
          case "materials":
            return materials ? (
              <MaterialsShowcaseSection key={block.id} materials={materials} />
            ) : null;
          case "news":
            return news ? <NewsSection key={block.id} posts={news} /> : null;
        }
        return null;
      // Hero chỉ có ở trang chủ
      case "hero":
        return null;
    }
  });
}
