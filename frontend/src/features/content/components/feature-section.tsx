import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import { reveal } from "@/components/shared/reveal";
import {
  Container,
  Section,
  SectionHeading,
} from "@/components/shared/section";
import { navHref } from "@/config/navigation";
import type { FeatureContent } from "@/data/pages/types";
import { cn } from "@/lib/utils";

/*
 * Ảnh + chữ (2026-11-11, tách từ "Con người tại xưởng" / "Xuất khẩu" của trang Về chúng tôi): ảnh lớn
 * 7 cột một bên, chữ 4 cột bên kia; ảnh bên phải thì trên điện thoại ảnh vẫn lên trước. Nút tuỳ chọn
 * dẫn tới một trang cố định của web.
 */
export function FeatureSection({
  content,
  tight = false,
}: {
  content: FeatureContent;
  /** Ngay sau một block Ảnh + chữ khác: bỏ khoảng trên để hai khối không cách quá xa */
  tight?: boolean;
}) {
  const t = useTranslations("Common");
  const right = content.imageSide === "right";
  const target = content.buttonTarget;
  return (
    <Section className={tight ? "pt-0 lg:pt-0" : undefined}>
      <Container>
        <div
          {...reveal("fade-up")}
          className="grid items-center gap-8 lg:grid-cols-12 lg:gap-8"
        >
          <div
            className={cn(
              "bg-surface-stone relative aspect-[3/2] overflow-hidden lg:col-span-7",
              right && "max-lg:row-start-1 lg:col-start-6",
            )}
          >
            <ImagePlaceholder
              label={content.image ?? undefined}
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </div>
          <div
            className={cn(
              "lg:col-span-4",
              right ? "lg:row-start-1" : "lg:col-start-9",
            )}
          >
            <SectionHeading
              eyebrow={content.kicker}
              title={content.title}
              className="mb-0 lg:mb-0"
            />
            <div className="text-ink-soft mt-6 space-y-5 leading-relaxed">
              {content.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {target ? (
              <ButtonLink href={navHref[target]} className="mt-8">
                {content.buttonLabel || t(`nav.${target}`)}
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </Container>
    </Section>
  );
}
