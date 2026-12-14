import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/*
 * Ô "Chờ BFC cung cấp" (2026-11-11): đánh dấu chỗ nội dung cần BFC xác nhận (mã chứng nhận, số liệu,
 * kinh nghiệm thị trường...), cùng tinh thần khung kẻ sọc chờ ảnh của ImagePlaceholder. Không tự điền số
 * hay tên chứng nhận vào chỗ này. Trang nào còn ô này thì để noindex và chưa đưa vào sitemap.
 */
export function PendingNote({
  children,
  tone = "light",
  className,
}: {
  children: React.ReactNode;
  /** "dark" khi đặt trên nền tối */
  tone?: "light" | "dark";
  className?: string;
}) {
  const t = useTranslations("Common");
  return (
    <div
      className={cn(
        "rounded-[2px] border border-dashed px-5 py-4 text-sm leading-relaxed",
        tone === "dark"
          ? "border-white/30 text-white/75"
          : "border-ink/25 text-ink-soft bg-[repeating-linear-gradient(135deg,#f3f3f3_0_10px,#ffffff_10px_20px)]",
        className,
      )}
    >
      <p
        className={cn(
          "mb-1 text-xs font-bold tracking-[.14em] uppercase",
          tone === "dark" ? "text-gold" : "text-forest",
        )}
      >
        {t("pending")}
      </p>
      {children}
    </div>
  );
}
