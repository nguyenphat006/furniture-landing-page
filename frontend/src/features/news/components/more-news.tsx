import { useFormatter, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import { EYEBROW } from "@/components/shared/section";
import { navHref } from "@/config/navigation";
import type { NewsPost } from "@/data/news/types";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { newsHref } from "./news-card";

/*
 * Cột "Tin khác" cạnh nội dung bài, kiểu danh sách ảnh nhỏ bên phải (phương án B, 14/11/2026).
 * Trước: khối nền xám, ảnh nhỏ bên trái + nhãn khung, cột hẹp làm ngày và nhãn tách 2 dòng.
 * Giờ: tiêu đề cột + link "Tất cả tin tức"; mỗi tin một hàng: ngày | loại (chữ màu) và tiêu đề bên trái,
 * ảnh vuông nhỏ bên phải chỉ để nhận diện. Thông báo có chữ loại màu vàng đậm (gold-ink, đủ tương phản).
 */

const LINK =
  "group/news focus-visible:outline-forest block hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-4";

export function MoreNews({
  posts,
  headingId = "more-news",
}: {
  posts: NewsPost[];
  headingId?: string;
}) {
  const t = useTranslations("News");
  const format = useFormatter();
  if (!posts.length) return null;

  return (
    <div>
      <div className="border-line mb-2 flex items-center justify-between gap-4 border-b pb-4">
        <h2 id={headingId} className={cn(EYEBROW, "text-forest")}>
          {t("more")}
        </h2>
        <Link
          href={navHref.news}
          className="group/all text-ink hover:text-forest inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-[.14em] uppercase transition-colors duration-(--duration-base) hover:no-underline"
        >
          {t("back")}
          <ArrowRight
            aria-hidden="true"
            strokeWidth={2.5}
            className="ease-out-soft size-3.5 transition-transform duration-(--duration-base) group-hover/all:translate-x-1"
          />
        </Link>
      </div>

      <ul className="divide-line divide-y">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link
              href={newsHref(p.slug)}
              className={cn(
                LINK,
                "grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-5 py-5",
              )}
            >
              <div className="min-w-0">
                <p className="text-ink-mute flex items-center gap-2 text-[11px] font-semibold tracking-[.14em] whitespace-nowrap uppercase tabular-nums">
                  <time dateTime={p.date}>
                    {format.dateTime(new Date(`${p.date}T00:00:00`), {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </time>
                  <span aria-hidden="true" className="bg-line h-3 w-px" />
                  <span
                    className={
                      p.kind === "notice" ? "text-gold-ink" : "text-forest"
                    }
                  >
                    {t(`kinds.${p.kind}`)}
                  </span>
                </p>
                <h3 className="text-ink group-hover/news:text-forest mt-2 line-clamp-3 text-[15px] leading-snug font-bold tracking-[-0.01em] text-pretty transition-colors duration-(--duration-base)">
                  {p.title}
                </h3>
              </div>
              <div className="bg-surface-stone relative aspect-square overflow-hidden">
                <ImagePlaceholder
                  label={p.cover}
                  alt={p.title}
                  sizes="96px"
                  className="ease-out-soft transition-transform duration-(--duration-slow) group-hover/news:scale-[1.04]"
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
