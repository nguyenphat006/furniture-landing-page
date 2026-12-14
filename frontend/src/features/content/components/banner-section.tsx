import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import { Container, Section } from "@/components/shared/section";
import type { BannerContent } from "@/data/pages/types";

/** Ảnh lớn hết khung container (vd ảnh nhà máy đầu trang Về chúng tôi). Chưa có ảnh thì khung kẻ sọc */
export function BannerSection({
  content,
  priority = false,
}: {
  content: BannerContent;
  /** Ảnh nằm ngay dưới đầu trang: tải sớm */
  priority?: boolean;
}) {
  return (
    <Section spacing="none">
      <Container>
        <div className="bg-surface-stone relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:aspect-[21/9]">
          <ImagePlaceholder
            label={content.image ?? undefined}
            sizes="(min-width: 1440px) 1350px, 100vw"
            priority={priority}
          />
        </div>
      </Container>
    </Section>
  );
}
