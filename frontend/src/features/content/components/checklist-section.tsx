import { Check } from "lucide-react";
import { PendingNote } from "@/components/shared/pending-note";
import { reveal } from "@/components/shared/reveal";
import {
  Container,
  Section,
  SectionHeading,
  type SectionTone,
} from "@/components/shared/section";

/*
 * Tiêu đề + danh sách dấu tích (2026-11-11, trang Nguồn gốc và Thị trường): tiêu đề, đoạn dẫn bên trái
 * 5 cột; danh sách (cùng kiểu dấu tích của section QC) và ô "Chờ BFC cung cấp" bên phải. Danh sách rỗng
 * thì chỉ còn ô chờ.
 */
export function ChecklistSection({
  kicker,
  title,
  lede,
  items = [],
  pending,
  tone = "light",
}: {
  kicker: string;
  title: string;
  lede?: string;
  items?: string[];
  /** Phần nội dung BFC chưa cung cấp */
  pending?: string;
  tone?: SectionTone;
}) {
  return (
    <Section tone={tone}>
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={kicker}
              title={title}
              className="mb-0 lg:mb-0"
            />
            {lede ? (
              <p className="text-ink-soft mt-6 max-w-[56ch] leading-relaxed">
                {lede}
              </p>
            ) : null}
          </div>
          <div className="grid content-start gap-8 lg:col-span-6 lg:col-start-7">
            {items.length > 0 ? (
              <ul {...reveal("stagger")} className="grid">
                {items.map((item, i) => (
                  <li
                    key={`${item}-${i}`}
                    className="border-line text-ink flex items-start gap-4 border-b py-5 first:border-t"
                  >
                    <span
                      aria-hidden="true"
                      className="bg-forest mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-white"
                    >
                      <Check strokeWidth={3} className="size-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
            {pending ? <PendingNote>{pending}</PendingNote> : null}
          </div>
        </div>
      </Container>
    </Section>
  );
}
