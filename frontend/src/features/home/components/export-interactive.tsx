"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { SectionHeading } from "@/components/shared/section";
import { cn } from "@/lib/utils";
import type { ExportSlide } from "@/data/pages/types";
import type { ExportCountry } from "../data/export-markets";

/*
 * Phần tương tác của section Xuất khẩu (2026-11-06): tiêu đề + khung bản đồ.
 * - Bản đồ (SVG dựng ở server, truyền qua prop `map`) + lớp HTML phủ:
 *   (2026-11-06) MỖI NƯỚC MỘT BADGE RIÊNG, không gom theo châu lục; chỉ hiện CỜ (viền màu nhấn),
 *   bỏ tên theo yêu cầu, tên chỉ hiện tooltip khi rê chuột / focus.
 *   Badge đặt tại điểm neo admin chọn trong CMS (trống = ngay tại nước), que mảnh trong SVG nối từ chấm nước tới badge.
 *   Dưới lg bản đồ quá nhỏ cho 15 badge → badge ẩn trên bản đồ, hiện thành hàng chip bên dưới.
 *   BFC là nhãn trắng cờ Việt Nam nằm dưới điểm.
 * - (2026-11-12) Bỏ hiệu ứng rê chuột một cờ thì làm mờ các nước khác; cờ đang rê chỉ phóng to nhẹ.
 * - (2026-11-12) Khung giới thiệu: nước có ảnh / mô tả trong CMS thì rê chuột, focus hoặc bấm cờ mở khung
 *   (nền trắng, chữ nhật nằm ngang: slide ảnh 4:3 bên trái, tiêu đề + mô tả của đúng ảnh đó bên phải). Bấm thì ghim, bấm ra ngoài hoặc Esc thì đóng.
 *   Cờ ở nửa trên bản đồ thì khung mở xuống, ngược lại mở lên; cờ sát mép trái / phải thì khung lệch vào trong.
 *   Dưới lg: chạm chip trong dải chạy ngang thì dải dừng, khung chi tiết hiện ngay dưới dải.
 *   Nước chưa có slide nào: chỉ hiện tên như trước.
 * - Cuộn tới → data-inview: đường cung nét liền tự vẽ, rồi vệt trắng chạy lặp dọc đường từ BFC tỏa ra.
 */

function Flag({ iso2, className }: { iso2: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG cờ tĩnh rất nhỏ, không cần next/image
    <img
      src={`/flags/${iso2}.svg`}
      alt=""
      width={20}
      height={20}
      loading="lazy"
      className={cn("shrink-0 rounded-full object-cover", className)}
    />
  );
}

const SIDE_CLASS = {
  L: "-translate-x-full -translate-y-1/2",
  R: "-translate-y-1/2",
  C: "-translate-x-1/2 -translate-y-1/2",
} as const;

const hasIntro = (c: ExportCountry) => c.slides.length > 0;

/** Vị trí khung giới thiệu theo chỗ cờ trên bản đồ (%): dọc mở xuống / lên, ngang lệch vào trong */
function placement(c: ExportCountry) {
  const below = c.label[1] < 50;
  const edge = c.label[0] < 30 ? "start" : c.label[0] > 70 ? "end" : "center";
  return { below, edge } as const;
}

const EDGE_CLASS = {
  start: { box: "left-0", caret: "left-[12px]" },
  end: { box: "right-0", caret: "right-[12px]" },
  center: { box: "left-1/2 -translate-x-1/2", caret: "left-1/2 -ml-1.5" },
} as const;

export type IntroLabels = { close: string; slide: string };

/**
 * Nội dung khung giới thiệu (12/11): mỗi slide một ảnh kèm tiêu đề + mô tả riêng, chữ đổi theo ảnh.
 * Nhiều slide thì tự mờ dần chuyển mỗi 3,5 giây khi khung đang mở; muốn chuyển thì bấm chấm trên ảnh.
 * Chữ các slide xếp chồng cùng một ô lưới nên khung cao theo slide dài nhất, chuyển slide không nhảy.
 */
function IntroCarousel({
  slides,
  playing,
  sizes,
  labels,
  imageClassName,
  textClassName,
}: {
  slides: ExportSlide[];
  playing: boolean;
  sizes: string;
  labels: IntroLabels;
  imageClassName?: string;
  textClassName?: string;
}) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const count = slides.length;

  // Bấm chấm thì đếm lại từ đầu (index nằm trong deps)
  useEffect(() => {
    if (!playing || reduce || count < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), 3500);
    return () => window.clearTimeout(id);
  }, [playing, reduce, count, index]);

  return (
    <>
      <span
        className={cn(
          "bg-stone relative block aspect-[4/3] shrink-0 overflow-hidden rounded-xl",
          imageClassName,
        )}
      >
        {slides.map((s, i) => (
          <Image
            key={`${s.image}-${i}`}
            src={s.image}
            alt=""
            fill
            sizes={sizes}
            className={cn(
              "object-cover transition-opacity duration-700",
              i === index ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
        {count > 1 ? (
          <span className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 rounded-full bg-black/35 px-1 backdrop-blur-sm">
            {slides.map((s, i) => (
              <button
                key={`${s.image}-${i}`}
                type="button"
                aria-label={`${labels.slide} ${i + 1}`}
                aria-current={i === index || undefined}
                onClick={() => setIndex(i)}
                className="group/dot grid h-4 place-items-center px-0.5"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full bg-white shadow transition-all duration-300",
                    i === index
                      ? "w-4"
                      : "w-1.5 opacity-60 group-hover/dot:opacity-100",
                  )}
                />
              </button>
            ))}
          </span>
        ) : null}
      </span>
      <span className={cn("grid min-w-0 flex-1 self-center", textClassName)}>
        {slides.map((s, i) => (
          <span
            key={`${s.image}-${i}`}
            aria-hidden={i !== index || undefined}
            className={cn(
              "block transition-opacity duration-500 [grid-area:1/1]",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <span
              aria-hidden="true"
              className="bg-gold mb-2.5 block h-0.5 w-6"
            />
            <span className="text-ink block text-sm leading-snug font-bold">
              {s.title}
            </span>
            {s.description ? (
              <span className="text-ink-soft mt-1.5 line-clamp-5 block text-[13px] leading-relaxed whitespace-pre-line">
                {s.description}
              </span>
            ) : null}
          </span>
        ))}
      </span>
    </>
  );
}

/** (12/11) Khung giới thiệu lg+: nền trắng, chữ nhật nằm ngang (ảnh trái, chữ phải), mũi nhọn chỉ về cờ */
function IntroCard({
  country,
  open,
  below,
  edge,
  labels,
}: {
  country: ExportCountry;
  open: boolean;
  below: boolean;
  edge: keyof typeof EDGE_CLASS;
  labels: IntroLabels;
}) {
  return (
    <span className="relative block w-[26rem] text-left">
      <span
        aria-hidden="true"
        className={cn(
          "absolute size-3 rotate-45 bg-white",
          EDGE_CLASS[edge].caret,
          below ? "-top-1.5" : "-bottom-1.5",
        )}
      />
      <span className="relative flex items-stretch overflow-hidden rounded-2xl bg-white p-2 shadow-[0_28px_60px_-14px_rgb(0_0_0/0.5)]">
        <IntroCarousel
          slides={country.slides}
          playing={open}
          sizes="208px"
          labels={labels}
          imageClassName="w-52"
          textClassName="px-4 py-2"
        />
      </span>
    </span>
  );
}

export function ExportInteractive({
  eyebrow,
  title,
  countries,
  hubLabel,
  labels,
  hubPos,
  map,
  aside,
}: {
  eyebrow: string;
  title: string;
  countries: ExportCountry[];
  hubLabel: string;
  /** Nhãn nút đóng và nút chấm chuyển ảnh ("Ảnh 1"...) của khung giới thiệu */
  labels: IntroLabels;
  /** Vị trí điểm gốc trên bản đồ, % theo chiều ngang / dọc */
  hubPos: [number, number];
  map: ReactNode;
  /** Cột số liệu cùng hàng bên phải bản đồ (xl+), căn giữa theo chiều dọc */
  aside?: ReactNode;
}) {
  /** Rê chuột / focus (tạm) và bấm (ghim); nước đang sáng = nước đang rê, không thì nước đã ghim */
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  /** Chip đang chọn ở dải dưới lg */
  const [picked, setPicked] = useState<string | null>(null);
  const active = hover ?? pinned;
  const mapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(mapRef, { once: true, amount: 0.3 });
  const pickedCountry = countries.find((c) => c.code === picked);

  // Bấm ra ngoài cờ / khung hoặc Esc thì bỏ ghim
  useEffect(() => {
    if (!pinned) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest("[data-export-badge]"))
        setPinned(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinned(null);
        setHover(null);
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pinned]);

  return (
    <div>
      <SectionHeading tone="light" eyebrow={eyebrow} title={title} />

      <div className="xl:flex xl:items-center xl:gap-12">
        <div
          ref={mapRef}
          data-inview={inView ? "" : undefined}
          className="export-map relative mx-auto max-w-[72rem] xl:min-w-0 xl:flex-1"
        >
          {map}

          {/* Badge từng nước (lg+): nút cờ + khung giới thiệu là anh em (không lồng nút trong nút) */}
          {countries.map((c, i) => {
            const intro = hasIntro(c);
            const open = active === c.code;
            const { below, edge } = placement(c);
            return (
              <div
                key={c.code}
                data-export-badge=""
                onMouseEnter={() => setHover(c.code)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(c.code)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                    setHover(null);
                }}
                style={
                  {
                    "--c": c.color,
                    left: `${c.label[0]}%`,
                    top: `${c.label[1]}%`,
                    transitionDelay: inView ? `${0.4 + i * 0.05}s` : undefined,
                  } as CSSProperties
                }
                className={cn(
                  "absolute hidden transition-opacity duration-500 lg:block",
                  open && "z-20",
                  !inView && "opacity-0",
                )}
              >
                <span
                  className={cn(
                    "relative block rounded-full",
                    SIDE_CLASS[c.side],
                  )}
                >
                  <button
                    type="button"
                    aria-label={c.name}
                    aria-expanded={intro ? open : undefined}
                    onClick={() => {
                      if (intro)
                        setPinned((p) => (p === c.code ? null : c.code));
                    }}
                    className={cn(
                      "block rounded-full outline-none",
                      intro ? "cursor-pointer" : "cursor-default",
                    )}
                  >
                    <Flag
                      iso2={c.iso2}
                      className={cn(
                        "size-9 shadow-[0_0_18px_-2px_var(--c),0_4px_10px_rgb(0_0_0/0.3)] ring-[3px] ring-(--c) transition-transform duration-300 [button:focus-visible_&]:ring-white",
                        open && "scale-125",
                      )}
                    />
                  </button>
                  {intro ? (
                    /* Lớp đệm pt/pb nối cờ với khung để rê chuột sang khung không bị đóng */
                    <span
                      className={cn(
                        "absolute",
                        EDGE_CLASS[edge].box,
                        below ? "top-full pt-4" : "bottom-full pb-4",
                        open ? "pointer-events-auto" : "pointer-events-none",
                      )}
                    >
                      <span
                        className={cn(
                          "block transition-[opacity,translate] duration-200",
                          open
                            ? "translate-y-0 opacity-100"
                            : below
                              ? "-translate-y-1 opacity-0"
                              : "translate-y-1 opacity-0",
                        )}
                      >
                        <IntroCard
                          country={c}
                          open={open}
                          below={below}
                          edge={edge}
                          labels={labels}
                        />
                      </span>
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "text-ink pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shadow-lg transition-opacity duration-200",
                        open ? "opacity-100" : "opacity-0",
                      )}
                    >
                      {c.name}
                    </span>
                  )}
                </span>
              </div>
            );
          })}

          {/* Điểm gốc BFC: nhãn trắng cờ Việt Nam, nằm DƯỚI điểm để không đè các đường cung */}
          <div
            className="absolute"
            style={{ left: `${hubPos[0]}%`, top: `${hubPos[1]}%` }}
          >
            <span className="absolute top-0 left-0 flex -translate-x-1/2 flex-col items-center">
              <span
                aria-hidden="true"
                className="h-2 w-[1.5px] bg-white sm:h-4"
              />
              <span
                aria-hidden="true"
                className="-mt-1 size-2 rotate-45 bg-white sm:-mt-1.5 sm:size-2.5"
              />
              <span className="text-forest relative z-10 -mt-1 flex items-center gap-2 rounded-full bg-white py-1 pr-3 pl-1 text-[10px] font-bold tracking-[.12em] whitespace-nowrap uppercase shadow-[0_8px_28px_-6px_white,0_4px_10px_rgb(0_0_0/0.25)] sm:-mt-1.5 sm:gap-3 sm:py-1.5 sm:pr-4 sm:pl-1.5 sm:text-xs">
                <Flag iso2="vn" className="size-5 sm:size-7" />
                {hubLabel}
              </span>
            </span>
          </div>
        </div>

        {aside ? <div className="hidden shrink-0 xl:block">{aside}</div> : null}
      </div>

      {/* Dưới lg: badge trên bản đồ quá nhỏ nên chuyển thành chip cờ + tên, 1 hàng tự chạy ngang
          (2026-11-12, globals.css .export-marquee); bản sao thứ hai chỉ để nối vòng nên aria-hidden.
          Chip của nước có giới thiệu là nút: chạm thì dải dừng và khung chi tiết hiện dưới dải. */}
      <div
        data-paused={picked ? "" : undefined}
        className="export-marquee -mx-gutter mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] lg:hidden"
      >
        <div
          className="export-marquee-track flex w-max"
          style={
            {
              "--marquee-duration": `${Math.max(countries.length, 4) * 3.5}s`,
            } as CSSProperties
          }
        >
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1 || undefined}
              className="flex shrink-0 gap-2 pr-2"
            >
              {countries.map((c) => {
                const chip = (
                  <>
                    <Flag iso2={c.iso2} className="size-6 ring-2 ring-(--c)" />
                    {c.name}
                  </>
                );
                const chipClass =
                  "flex shrink-0 items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-xs font-semibold whitespace-nowrap ring-1 transition-colors";
                return (
                  <li
                    key={c.code}
                    style={{ "--c": c.color } as CSSProperties}
                    className="flex"
                  >
                    {hasIntro(c) ? (
                      <button
                        type="button"
                        tabIndex={copy === 1 ? -1 : undefined}
                        aria-pressed={picked === c.code}
                        onClick={() =>
                          setPicked((p) => (p === c.code ? null : c.code))
                        }
                        className={cn(
                          chipClass,
                          picked === c.code
                            ? "text-ink bg-white ring-white"
                            : "bg-white/10 text-white ring-white/30",
                        )}
                      >
                        {chip}
                      </button>
                    ) : (
                      <span
                        className={cn(
                          chipClass,
                          "bg-white/10 text-white ring-white/15",
                        )}
                      >
                        {chip}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>

      {/* Khung chi tiết dưới lg: cùng kiểu khung trên bản đồ (nền trắng, ảnh trái, chữ của ảnh đó bên phải) */}
      {pickedCountry ? (
        <div className="relative mt-4 flex items-stretch gap-1 rounded-2xl bg-white p-2 shadow-[0_28px_60px_-14px_rgb(0_0_0/0.5)] lg:hidden">
          <IntroCarousel
            key={pickedCountry.code}
            slides={pickedCountry.slides}
            playing
            sizes="(min-width: 640px) 192px, 144px"
            labels={labels}
            imageClassName="w-36 self-start sm:w-48"
            textClassName="py-1.5 pr-9 pl-3"
          />
          <button
            type="button"
            onClick={() => setPicked(null)}
            aria-label={labels.close}
            className="text-ink-mute hover:text-ink absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-white"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
