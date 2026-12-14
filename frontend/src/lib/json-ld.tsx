/*
 * Dữ liệu có cấu trúc schema.org (JSON-LD) dùng chung. Chỉ dùng trong server component: URL tuyệt đối
 * lấy từ SITE_URL (biến môi trường phía server).
 * Kiểm tra: https://search.google.com/test/rich-results
 */

export type Json = Record<string, unknown>;

/** Bỏ trường rỗng (chuỗi trống, mảng trống, undefined, null), không tự đặt giá trị thay */
export function compact(obj: Json): Json {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) =>
        v !== undefined &&
        v !== null &&
        v !== "" &&
        !(Array.isArray(v) && v.length === 0),
    ),
  );
}

export function JsonLd({ data }: { data: Json }) {
  return (
    <script
      type="application/ld+json"
      // Chặn chèn thẻ HTML qua dữ liệu (khuyến nghị của Next): đổi "<" thành <
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
