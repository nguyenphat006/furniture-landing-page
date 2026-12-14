import { Fragment } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/lib/json-ld";
import { localePath, siteUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";

/*
 * Breadcrumb chung (2026-11-06, tách từ PageHeader để trang chi tiết sản phẩm dùng y hệt):
 * Trang chủ / <các cấp cha> / <trang hiện tại>. Chữ nhỏ in hoa, cấp cha xám, dấu "/" đen,
 * trang hiện tại đen đậm vừa (semibold).
 * (2026-11-09) Luôn một dòng: trang hiện tại dài (tên bài tin tức, tên sản phẩm) bị cắt "..." theo
 * chỗ còn lại (tối đa ~48 ký tự ở màn lớn), tên đầy đủ hiện khi rê chuột (title); cấp cha không cắt.
 * (2026-11-11) Mobile (< sm) chỉ giữ cấp cha gần nhất, cấp cha đó cũng cắt "..." khi thiếu chỗ: trang
 * chi tiết sản phẩm (Sản phẩm / Sofa & Sofa góc / tên) làm tràn ngang màn 360px. Thiếu chỗ thì tên trang hiện tại
 * co lại, cấp cha giữ nguyên tới tối đa 40% bề ngang rồi mới cắt.
 * (2026-11-13) Kèm JSON-LD BreadcrumbList cùng các cấp, để Google hiện đường dẫn thay URL trong kết
 * quả tìm kiếm. Trang hiện tại không kèm URL (Google lấy URL của trang). Chỉ dùng trong server component.
 */
export function Breadcrumb({
  current,
  parents = [],
  className,
}: {
  current: string;
  parents?: { label: string; href: string }[];
  className?: string;
}) {
  const t = useTranslations("Common");
  const locale = useLocale();
  const levels = [{ label: t("breadcrumbHome"), href: "/" }, ...parents];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      ...levels.map((level, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: level.label,
        item: new URL(localePath(level.href, locale), siteUrl()).toString(),
      })),
      { "@type": "ListItem", position: levels.length + 1, name: current },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      {/* Mobile (13/11/2026, font Montserrat rộng): giãn chữ ít hơn, mục cha hẹp lại để tên trang hiện
          còn nhận ra được (trước chỉ còn "COLETT…") */}
      <nav
        aria-label="Breadcrumb"
        className={cn(
          "text-ink-mute mb-6 flex min-w-0 items-baseline text-xs tracking-[.16em] whitespace-nowrap uppercase max-sm:tracking-[.08em] xl:mb-8",
          className,
        )}
      >
        <Link href="/" className="hover:text-ink shrink-0 transition-colors">
          {t("breadcrumbHome")}
        </Link>
        <span className="text-ink mx-2 shrink-0" aria-hidden="true">
          /
        </span>
        {parents.map((p, i) => {
          const last = i === parents.length - 1;
          return (
            <Fragment key={p.href}>
              <Link
                href={p.href}
                className={cn(
                  "hover:text-ink transition-colors",
                  last
                    ? "max-w-[40%] shrink-0 truncate max-sm:max-w-[28%]"
                    : "shrink-0 max-sm:hidden",
                )}
              >
                {p.label}
              </Link>
              <span
                className={cn(
                  "text-ink mx-2 shrink-0",
                  !last && "max-sm:hidden",
                )}
                aria-hidden="true"
              >
                /
              </span>
            </Fragment>
          );
        })}
        <span
          className="text-ink max-w-[48ch] min-w-0 truncate font-semibold"
          aria-current="page"
          title={current}
        >
          {current}
        </span>
      </nav>
    </>
  );
}
