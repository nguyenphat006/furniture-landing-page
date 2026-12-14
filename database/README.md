# Bản dump database landing page

`landing-page.sqlite3` là bản sao database CMS (SQLite) ngày 14/12/2026: sản phẩm, vật liệu, tin tức, các trang nội dung, menu và cài đặt website.

Đã bỏ khỏi bản này: mật khẩu và thông tin tài khoản admin, phiên đăng nhập, nhật ký, địa chỉ IP, liên hệ của khách, email nhận thông báo.

## Khôi phục trên máy local

Chạy từ thư mục gốc của repo. Lệnh `cp` ghi đè `backend/db.sqlite3` đang có, nên sao lưu trước nếu cần.

```bash
cp database/landing-page.sqlite3 backend/db.sqlite3
mkdir -p backend/media && cp -r database/media/. backend/media/
cd backend
python -m uv run python manage.py migrate
python -m uv run python manage.py createsuperuser
```

## Ảnh

`media/` chứa đủ 582 file mà database đang dùng: ảnh gốc, ảnh thu nhỏ và tệp đính kèm. Lệnh ở trên đã chép sang `backend/media/`.
