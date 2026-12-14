import { PendingNote } from "@/components/shared/pending-note";
import { reveal } from "@/components/shared/reveal";
import {
  Container,
  Section,
  SectionHeading,
} from "@/components/shared/section";

/*
 * Chuỗi nguồn gốc gỗ (2026-11-11, trang Nguồn gốc & bền vững): 4 bước từ rừng trồng đến container, số
 * bước vàng như "Sáu bước" ở trang Năng lực; dưới là ô chờ BFC cung cấp mã chứng nhận chuỗi hành trình.
 */
export type SourcingChainContent = {
  kicker: string;
  title: string;
  steps: { name: string; desc: string }[];
  pending: string;
};

export function SourcingChain({ content }: { content: SourcingChainContent }) {
  return (
    <Section tone="stone">
      <Container>
        <SectionHeading eyebrow={content.kicker} title={content.title} />
        <ol
          {...reveal("stagger")}
          className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {content.steps.map((step, i) => (
            <li
              key={`${step.name}-${i}`}
              className="border-ink/15 border-t pt-5 pb-8"
            >
              <span
                aria-hidden="true"
                className="text-gold block text-[28px] leading-none font-bold tracking-[-0.03em] tabular-nums"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-ink mt-4 font-bold">{step.name}</h3>
              <p className="text-ink-soft mt-1.5 text-sm leading-relaxed">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
        <PendingNote className="mt-4 max-w-[64ch]">
          {content.pending}
        </PendingNote>
      </Container>
    </Section>
  );
}
