"use client";

import { useEffect } from "react";

/**
 * Đặt tiêu đề tab phía trình duyệt, cho trang không dùng được generateMetadata (trang 404:
 * xem ghi chú ở [locale]/not-found.tsx). Bot không thấy tiêu đề này; trang 404 đã noindex.
 */
export function DocumentTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = title;
  }, [title]);
  return null;
}
