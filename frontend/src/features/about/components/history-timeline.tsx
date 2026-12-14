"use client";

import { useEffect, useRef, useState } from "react";
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import {
  Factory,
  Flag,
  PaintRoller,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  Container,
  Section,
  SectionHeading,
} from "@/components/shared/section";
import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import type { HistoryContent } from "@/data/pages/types";
import type { MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * Lịch sử hình thành, trang About. (2026-11-12) Phương án E (canvas "BFC Hành trình phương án layout"):
 * - lg+: mỗi mốc một hàng: năm cỡ lớn xoay dọc bên trái, tên + mô tả ở giữa, ảnh bên phải (ảnh tuỳ chọn
 *   trong CMS, không có ảnh thì chữ chiếm hết). Cột phải là trục năm dính (sticky) kiêm điều hướng: mốc đang
 *   đọc (hàng đi qua giữa màn hình) to lên, chấm vàng; đoạn trục đã qua tô vàng. Bấm năm thì cuộn tới mốc.
 * - Dưới lg: trục dọc bên trái chia đoạn giữa các mốc; cuộn tới đâu mốc sáng tới đó, đoạn nối tới mốc vừa sáng
 *   tô vàng (vạch dừng ở mốc cuối); nội dung bên phải, ảnh (nếu có) dưới mô tả.
 * - Giảm chuyển động: mọi mốc hiện rõ, không làm mờ; cuộn tới mốc không dùng hiệu ứng trượt.
 * Nền giữ như cũ (forest ngả gold, lưới chấm mờ, năm thành lập viền mảnh chìm phía sau).
 * Dữ liệu từ CMS (block Lịch sử) hoặc mock messages AboutPage.history.items + ảnh aboutImages.history.
 * year = "now" → năm hiện tại. 2016 / 2019 trong mock là DỮ LIỆU MẪU, phải thay bằng mốc BFC xác nhận.
 */

type Milestone = HistoryContent["items"][number];

// Thành lập, xưởng kim loại, sơn tĩnh điện, nhà máy hôm nay; lặp vòng nếu nhiều mốc hơn (trục mobile)
const ICONS: LucideIcon[] = [Flag, Wrench, PaintRoller, Factory];

function Node({
  icon: Icon,
  lit,
  className,
}: {
  icon: LucideIcon;
  lit: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "ease-out-soft relative grid size-12 place-items-center rounded-full border-[1.5px] transition-[background-color,border-color,box-shadow,color] duration-500",
        lit
          ? "border-gold bg-gold text-ink shadow-[0_0_0_8px_color-mix(in_oklab,var(--color-gold)_22%,transparent),0_0_32px_color-mix(in_oklab,var(--color-gold)_55%,transparent)]"
          : "border-white/30 bg-[color-mix(in_oklab,var(--color-forest)_85%,black)] text-white/60",
        className,
      )}
    >
      <Icon strokeWidth={2.25} className="size-5" />
    </span>
  );
}

/** Số mốc đã sáng theo tiến độ cuộn 0..1 (trục mobile) */
function useLitCount(
  progress: MotionValue<number>,
  n: number,
  reduce: boolean | null,
) {
  const [lit, setLit] = useState(reduce ? n : 0);
  useMotionValueEvent(progress, "change", (v) => {
    if (reduce) return;
    let count = 0;
    for (let i = 0; i < n; i++) {
      const at = n > 1 ? i / (n - 1) : 0;
      if (v >= at - 0.02) count = i + 1;
    }
    setLit(count);
  });
  return reduce ? n : lit;
}

/** Mốc đang đọc (lg+): hàng đi qua dải giữa màn hình; mặc định mốc đầu */
function useActiveRow(
  rows: React.RefObject<(HTMLLIElement | null)[]>,
  n: number,
) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const els = rows.current.filter((el): el is HTMLLIElement => el !== null);
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = els.indexOf(e.target as HTMLLIElement);
          if (i >= 0) setActive(i);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rows, n]);
  return active;
}

function MilestoneImage({
  m,
  sizes,
  className,
}: {
  m: Milestone;
  sizes: string;
  className?: string;
}) {
  if (!m.image) return null;
  return (
    <div
      className={cn(
        "relative aspect-[16/10] overflow-hidden rounded-xl bg-black/20",
        className,
      )}
    >
      <ImagePlaceholder
        label={m.image}
        alt={`${m.year}: ${m.title}`}
        sizes={sizes}
      />
    </div>
  );
}

export function HistoryTimeline({ content }: { content: HistoryContent }) {
  const currentYear = String(new Date().getFullYear());
  const items = content.items.map((m) =>
    m.year === "now" ? { ...m, year: currentYear } : m,
  );
  const n = items.length;
  const reduce = useReducedMotion();

  // lg+: hàng đang đọc
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const active = useActiveRow(rowRefs, n);
  const goTo = (i: number) =>
    rowRefs.current[i]?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "center",
    });

  // Dưới lg: tiến độ trục dọc từ khi danh sách vào 90% màn hình tới khi đáy lên 75% (sáng sớm, không phải cuộn sâu)
  const railRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress: railScroll } = useScroll({
    target: railRef,
    offset: ["start 90%", "end 75%"],
  });
  const rail = useSpring(railScroll, { stiffness: 200, damping: 32 });
  const railLit = useLitCount(rail, n, reduce);

  return (
    <Section
      id="history"
      tone="brand"
      className="relative isolate overflow-clip"
    >
      {/* Nền: gradient forest ngả gold, vầng sáng gold, lưới chấm mờ dần, năm thành lập chìm phía sau */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[linear-gradient(120deg,var(--color-forest)_55%,color-mix(in_oklab,var(--color-forest)_82%,var(--color-gold))_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(55%_70%_at_88%_0%,color-mix(in_oklab,var(--color-gold)_34%,transparent),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.22)_1px,transparent_1.6px)] [mask-image:linear-gradient(to_bottom,black,transparent_85%)] bg-size-[24px_24px]" />
        <span className="absolute -right-[0.06em] -bottom-[0.22em] text-[clamp(10rem,30vw,30rem)] leading-none font-semibold tracking-[-0.04em] text-transparent tabular-nums select-none [-webkit-text-stroke:1px_rgb(255_255_255/0.1)]">
          2010
        </span>
      </div>

      <Container>
        <SectionHeading
          tone="light"
          eyebrow={content.kicker}
          title={content.title}
        />

        {/* lg+: danh sách mốc + trục năm dính bên phải */}
        <div className="hidden gap-16 lg:grid lg:grid-cols-[minmax(0,1fr)_9rem]">
          <ol className="grid gap-10">
            {items.map((m, i) => {
              const on = reduce || i === active;
              return (
                <li
                  key={`${m.year}-${i}`}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  className={cn(
                    "ease-out-soft grid items-center gap-9 transition-opacity duration-500",
                    m.image
                      ? "grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,24rem)]"
                      : "grid-cols-[4.5rem_minmax(0,1fr)]",
                    on ? "opacity-100" : "opacity-55",
                  )}
                >
                  <p
                    className={cn(
                      "rotate-180 justify-self-center text-[4rem] leading-none font-bold tracking-[-0.02em] tabular-nums transition-colors duration-500 [writing-mode:vertical-rl]",
                      on ? "text-gold" : "text-white/30",
                    )}
                  >
                    {m.year}
                  </p>
                  <div className="border-t border-white/15 pt-5">
                    <h3 className="text-xl font-bold tracking-[.03em] text-white uppercase">
                      {m.title}
                    </h3>
                    <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-white/80">
                      {m.desc}
                    </p>
                  </div>
                  <MilestoneImage
                    m={m}
                    sizes="(min-width: 1024px) 384px, 0px"
                  />
                </li>
              );
            })}
          </ol>

          <nav aria-label={content.title} className="relative">
            <div className="sticky top-28">
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-5 bottom-5 left-3 w-px -translate-x-1/2 bg-white/20"
                />
                <span
                  aria-hidden="true"
                  className="bg-gold ease-out-soft absolute top-5 left-3 w-0.5 -translate-x-1/2 transition-[height] duration-500"
                  style={{
                    height:
                      n > 1 ? `calc((100% - 2.5rem) * ${active / (n - 1)})` : 0,
                  }}
                />
                <ul className="relative grid gap-6">
                  {items.map((m, i) => {
                    const current = i === active;
                    const past = i <= active;
                    return (
                      <li key={`${m.year}-${i}`}>
                        <button
                          type="button"
                          onClick={() => goTo(i)}
                          aria-current={current ? "step" : undefined}
                          className={cn(
                            "focus-visible:outline-gold flex min-h-11 w-full cursor-pointer items-center gap-4 text-left tabular-nums transition-[color,font-size] duration-300 focus-visible:outline-2 focus-visible:outline-offset-4",
                            current
                              ? "text-gold text-[1.375rem] font-bold"
                              : past
                                ? "hover:text-gold text-base font-medium text-white"
                                : "text-base font-medium text-white/55 hover:text-white",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="grid w-6 shrink-0 place-items-center"
                          >
                            <span
                              className={cn(
                                "rounded-full border-2 transition-all duration-300",
                                current ? "size-6" : "size-3.5",
                                past
                                  ? "border-gold bg-gold"
                                  : "border-white/40 bg-[color-mix(in_oklab,var(--color-forest)_85%,black)]",
                                current &&
                                  "shadow-[0_0_0_6px_color-mix(in_oklab,var(--color-gold)_22%,transparent)]",
                              )}
                            />
                          </span>
                          {m.year}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </nav>
        </div>

        {/* Dưới lg: trục dọc, vạch vàng tô dần theo cuộn */}
        <ol ref={railRef} className="grid gap-12 lg:hidden">
          {items.map((m, i) => {
            const lit = i < railLit;
            const last = i === n - 1;
            return (
              <li
                key={`${m.year}-${i}`}
                className="relative grid grid-cols-[3rem_1fr] gap-5"
              >
                {/* Đoạn nối từ mốc này xuống mốc sau (qua khoảng gap-12); tô vàng khi mốc sau sáng */}
                {!last ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="absolute top-12 -bottom-12 left-6 w-px -translate-x-1/2 bg-white/20"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "bg-gold ease-out-soft absolute top-12 -bottom-12 left-6 w-0.5 origin-top -translate-x-1/2 shadow-[0_0_12px_color-mix(in_oklab,var(--color-gold)_70%,transparent)] transition-transform duration-700",
                        i + 1 < railLit ? "scale-y-100" : "scale-y-0",
                      )}
                    />
                  </>
                ) : null}
                <Node
                  icon={ICONS[i % ICONS.length]}
                  lit={lit}
                  className="z-10"
                />
                <div
                  className={cn(
                    "ease-out-soft pt-1 transition-[opacity,translate] duration-700",
                    lit
                      ? "translate-y-0 opacity-100"
                      : "translate-y-3 opacity-35",
                  )}
                >
                  <p className="text-gold text-[clamp(2.5rem,9vw,3.5rem)] leading-none font-bold tracking-[-0.02em] tabular-nums [text-shadow:0_8px_24px_rgb(0_0_0/0.28)]">
                    {m.year}
                  </p>
                  <h3 className="mt-3 text-base font-bold tracking-[.04em] text-white uppercase">
                    {m.title}
                  </h3>
                  <p className="mt-2 max-w-[40ch] text-[15px] leading-relaxed text-white/80">
                    {m.desc}
                  </p>
                  <MilestoneImage
                    m={m}
                    sizes="(min-width: 1024px) 0px, (min-width: 640px) 520px, 90vw"
                    className="mt-4 max-w-[32rem]"
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}
