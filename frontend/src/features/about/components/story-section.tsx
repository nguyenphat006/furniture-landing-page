import { useTranslations } from "next-intl";
import { CountUpText } from "@/components/shared/count-up";
import { reveal } from "@/components/shared/reveal";
import {
  Container,
  Section,
  SectionHeading,
} from "@/components/shared/section";
import type { StoryContent } from "@/data/pages/types";

/*
 * Câu chuyện (trang Về chúng tôi, 2026-11-05; nội dung từ CMS từ 2026-11-11): đoạn dẫn đậm + các
 * đoạn văn ở cột trái, cột phải là bảng tóm tắt dính khi cuộn, số chạy đếm lên.
 */
export function StorySection({ content }: { content: StoryContent }) {
  const t = useTranslations("AboutPage.story");
  return (
    <Section id="story">
      <Container>
        <div
          {...reveal("fade-up")}
          className="grid gap-12 lg:grid-cols-12 lg:gap-8"
        >
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow={content.kicker}
              title={content.title}
              className="mb-0 lg:mb-0"
            />
            {content.lead ? (
              <p className="text-ink mt-8 text-lg leading-relaxed font-medium lg:text-xl">
                {content.lead}
              </p>
            ) : null}
            <div className="text-ink-soft mt-6 space-y-5 leading-relaxed">
              {content.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          {content.facts.length ? (
            <aside className="lg:col-span-4 lg:col-start-9">
              <dl
                aria-label={t("factsAria")}
                className="border-line border-t lg:sticky lg:top-[calc(80px+2rem)]"
              >
                {content.facts.map((f) => (
                  <div
                    key={f.label}
                    className="border-line flex items-baseline justify-between gap-6 border-b py-5"
                  >
                    <dt className="text-ink-mute text-xs font-semibold tracking-[.14em] uppercase">
                      {f.label}
                    </dt>
                    <dd className="text-ink text-right text-xl font-bold tracking-[-0.03em] tabular-nums">
                      <CountUpText text={f.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          ) : null}
        </div>
      </Container>
    </Section>
  );
}
