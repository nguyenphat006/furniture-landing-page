import { PendingNote } from "@/components/shared/pending-note";
import { reveal } from "@/components/shared/reveal";
import {
  Container,
  Section,
  SectionHeading,
} from "@/components/shared/section";

/*
 * Danh sách thị trường (2026-11-11, trang Thị trường xuất khẩu): mỗi thị trường một khối gồm cờ tròn
 * (public/flags, như section Xuất khẩu; EU không có cờ riêng nên xếp cờ vài nước) + tên,
 * các quy định khách hàng thường hỏi (tên luật + một câu tóm tắt) và ô chờ BFC cung cấp kinh nghiệm thật
 * với thị trường đó. Chỉ tóm tắt quy định, không khẳng định BFC đã đáp ứng.
 */
export type MarketsListContent = {
  kicker: string;
  title: string;
  rulesLabel: string;
  note: string;
  pending: string;
  items: {
    key: string;
    name: string;
    flags: string[];
    rules: { name: string; desc: string }[];
  }[];
};

export function MarketsList({ content }: { content: MarketsListContent }) {
  return (
    <Section>
      <Container>
        <SectionHeading eyebrow={content.kicker} title={content.title} />
        <ul {...reveal("stagger")} className="grid">
          {content.items.map((market) => (
            <li
              key={market.key}
              id={market.key}
              className="border-line grid scroll-mt-32 gap-6 border-t py-10 lg:grid-cols-12 lg:gap-8"
            >
              <div className="flex items-center gap-4 self-start lg:col-span-4">
                <span className="flex -space-x-2">
                  {market.flags.map((iso2) => (
                    // eslint-disable-next-line @next/next/no-img-element -- SVG cờ tĩnh rất nhỏ, như section Xuất khẩu
                    <img
                      key={iso2}
                      src={`/flags/${iso2}.svg`}
                      alt=""
                      width={32}
                      height={32}
                      loading="lazy"
                      className="size-8 shrink-0 rounded-full object-cover ring-2 ring-white"
                    />
                  ))}
                </span>
                <h3 className="text-ink text-h3 font-bold">{market.name}</h3>
              </div>
              <div className="grid gap-6 lg:col-span-7 lg:col-start-6">
                <div>
                  <p className="text-ink-mute mb-3 text-xs font-bold tracking-[.14em] uppercase">
                    {content.rulesLabel}
                  </p>
                  <dl className="grid gap-4">
                    {market.rules.map((rule) => (
                      <div key={rule.name}>
                        <dt className="text-ink font-semibold">{rule.name}</dt>
                        <dd className="text-ink-soft mt-1 text-[15px] leading-relaxed">
                          {rule.desc}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <PendingNote>{content.pending}</PendingNote>
              </div>
            </li>
          ))}
        </ul>
        <p className="text-ink-mute border-line border-t pt-6 text-sm">
          {content.note}
        </p>
      </Container>
    </Section>
  );
}
