"""Kích thước ảnh (rendition Wagtail) mà API catalog trả về, dạng WebP.

`url` cho ảnh lớn / lightbox, `thumb` cho thẻ danh sách. Đổi ở đây thì chạy lại import_mock (hoặc
mở lại API) để tạo ảnh mới.

Đây là ảnh NGUỒN cho bộ tối ưu ảnh của Next, không phải ảnh gửi thẳng tới trình duyệt: Next cắt
theo kích thước màn hình và nén lại (AVIF / WebP). Vì vậy giữ chất lượng cao (90) để chỉ có một lần
nén mạnh ở Next, tránh nén chồng hai lần làm ảnh mờ; cạnh dài đủ cho màn hình retina (13/11/2026).
Wagtail không phóng to ảnh nhỏ hơn khung `max-`, nên ảnh gốc nhỏ vẫn giữ nguyên cỡ gốc.
"""

RENDITION_LARGE = "max-2400x2400|format-webp|webpquality-90"
RENDITION_THUMB = "max-1200x1200|format-webp|webpquality-90"
