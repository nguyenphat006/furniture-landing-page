import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import {
  Container,
  Section,
  SectionHeading,
} from "@/components/shared/section";
import { navHref } from "@/config/navigation";
import type { OemContent } from "@/data/pages/types";
import { cn } from "@/lib/utils";
import { reveal } from "@/components/shared/reveal";

/*
 * Quy trình hợp tác OEM (2026-11-05). Gộp OemSection + ProcessDetailSection cũ (giữ file, không render).
 * Nền forest đậm (brand) để ngắt chuỗi 3 section trắng phía trên (Bề mặt, QC, Chứng nhận).
 *   1. Tiêu đề + nút "Gửi yêu cầu làm mẫu".
 *   2. 3 thẻ GIAI ĐOẠN nền trắng (xl: 3 cột; md đến xl: thẻ nằm ngang ảnh trái; mobile: dọc) (bản 2, thay 6 bước xếp ngang): ảnh thật + tên giai đoạn
 *      + 2 bước bên trong, mỗi bước gắn nhãn ai thực hiện (Bạn / BFC).
 *   FAQ đã tách thành section riêng nền trắng (faq-section.tsx).
 * Ảnh tạm: Teak_8 (CNC, thẩm định kỹ thuật), 1_4_2 (phòng chụp mẫu), Teak_5 (xưởng teak).
 * (2026-11-11) Chữ, giai đoạn, bước, ảnh từ CMS (Trang → Năng lực, khối Quy trình OEM). Số bước đánh
 * liên tục qua các giai đoạn.
 */

const pad = (n: number) => String(n).padStart(2, "0");

export function OemProcessSection({ content }: { content: OemContent }) {
  const t = useTranslations("CapabilitiesPage.oemProcess");

  return (
    <Section id="oem" tone="brand">
      <Container>
        <SectionHeading
          tone="light"
          eyebrow={content.kicker}
          title={content.title}
          action={
            <ButtonLink
              href={{
                pathname: navHref.contact,
                query: { purpose: "oem" },
                hash: "contact-form",
              }}
              tone="light"
            >
              {content.buttonLabel || t("cta")}
            </ButtonLink>
          }
        />

        <ol
          {...reveal("stagger")}
          className="grid gap-5 lg:gap-6 xl:grid-cols-3"
        >
          {content.phases.map((phase, i) => (
            <li
              key={`${phase.name}-${i}`}
              className="group/phase text-ink flex flex-col overflow-hidden rounded-[2px] bg-white md:max-xl:grid md:max-xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
            >
              <div className="bg-surface-stone relative aspect-[3/2] overflow-hidden md:max-xl:aspect-auto md:max-xl:min-h-full">
                <ImagePlaceholder
                  label={phase.image ?? undefined}
                  sizes="(min-width: 1280px) 33vw, (min-width: 768px) 40vw, 100vw"
                  className="ease-out-soft transition-transform duration-(--duration-slow) group-hover/phase:scale-[1.04]"
                />
              </div>

              <div className="flex flex-1 flex-col p-6 lg:p-8">
                <p className="text-gold-ink text-eyebrow font-bold uppercase">
                  {t("phaseLabel")} {pad(i + 1)}
                </p>
                <h3 className="text-h3 mt-2 font-bold">{phase.name}</h3>

                <ol className="mt-6">
                  {phase.steps.map(({ name, desc, owner }, j) => (
                    <li
                      key={`${name}-${j}`}
                      className="border-line grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 border-t py-5 last:pb-0"
                    >
                      <span className="text-gold-ink pt-0.5 text-sm font-semibold tabular-nums">
                        {pad(stepBase(content, i) + j + 1)}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                          <h4 className="font-bold">{name}</h4>
                          <span
                            title={t(`ownerAria.${owner}`)}
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[.08em] uppercase",
                              owner === "you"
                                ? "border-gold text-gold-ink border"
                                : "bg-forest text-white",
                            )}
                          >
                            <span className="sr-only">
                              {t(`ownerAria.${owner}`)}
                            </span>
                            <span aria-hidden="true">
                              {t(`owner.${owner}`)}
                            </span>
                          </span>
                        </div>
                        <p className="text-ink-soft mt-1.5 text-sm leading-relaxed">
                          {desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

/** Số bước trước giai đoạn thứ i (đánh số liên tục 01-06 qua các giai đoạn) */
function stepBase(content: OemContent, i: number) {
  return content.phases
    .slice(0, i)
    .reduce((n, phase) => n + phase.steps.length, 0);
}
