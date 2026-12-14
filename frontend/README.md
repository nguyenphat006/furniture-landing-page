# BFC Landing Page — Frontend

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + next-intl.
Nội dung đọc từ CMS (`../backend`) khi có `CMS_API_URL`, không thì dùng dữ liệu mẫu trong `src/data`.
Triển khai: [../deploy/README.md](../deploy/README.md) (image từ `Dockerfile`, bản `output: "standalone"`).

## Chạy dự án

```bash
npm install
cp .env.example .env.local   # tuỳ chọn: nối CMS, captcha (giải thích trong file)
npm run dev        # http://localhost:4000
npm run build      # build production (có CMS_API_URL thì CMS phải đang chạy)
npm run lint       # kiểm tra ESLint
npm run format     # format code bằng Prettier
npm run cms:types  # sinh lại src/types/cms-schema.d.ts sau khi backend đổi openapi.yaml
npm run test:e2e   # test khói Playwright (e2e/): tự chạy next start cổng 3100 từ bản build sẵn
E2E_BASE_URL=http://localhost:4000 npm run test:e2e   # hoặc test thẳng vào server đang chạy (dev, QC 4200)
# Lần đầu cài trình duyệt: npx playwright install chromium. Không có CMS thì đặt E2E_NO_CMS=1 (như CI)
```

## Đa ngôn ngữ (next-intl)

- Locale hỗ trợ: `vi` (mặc định, không có prefix URL) và `en` (`/en`).
- Chuỗi dịch đặt tại `messages/vi.json` và `messages/en.json`, nhóm theo namespace (vd. `HomePage`, `Common`).
- Cấu hình routing tại `src/i18n/routing.ts`; thêm locale mới chỉ cần sửa file này + thêm file messages tương ứng.
- **Luôn** import `Link`, `useRouter`, `usePathname`, `redirect` từ `@/i18n/navigation` (không dùng `next/link` / `next/navigation` trực tiếp) để URL giữ đúng locale.

## Cấu trúc thư mục

Phụ thuộc chỉ đi một chiều: `app` → `features` → `components` / `data` / `lib` / `config` / `types`.
Tầng dưới không import tầng trên (eslint chặn, xem `eslint.config.mjs`).

```
src/
├── app/                   # Chỉ route: page / layout / route handler. Giữ mỏng, gọi vào features
│   ├── [locale]/          # Mọi trang nằm dưới segment locale
│   ├── api/               # Route handler (search, draft, revalidate)
│   └── globals.css        # Tailwind v4 + design token
├── features/<module>/     # Mỗi trang / tính năng một module, cùng một khuôn:
│   ├── components/        #   UI riêng của module
│   ├── data/              #   Nội dung, mock, lấy dữ liệu CMS chỉ module này dùng
│   ├── lib/               #   Hàm xử lý riêng (vd search/lib/normalize, contact/lib/security)
│   ├── actions.ts         #   Server action (nếu có)
│   ├── types.ts           #   Kiểu riêng (nếu có)
│   ├── index.ts           #   Cửa ngõ UI: nơi khác chỉ import "@/features/<module>"
│   ├── server.ts          #   Cửa ngõ dữ liệu CHỈ phía server: "@/features/<module>/server"
│   └── dev.ts             #   (hiếm) thứ chỉ trang /dev dùng, tách để không kéo thư viện nặng vào trang thường
├── components/
│   ├── ui/                # Component shadcn/ui (npx shadcn add <name>)
│   ├── layout/            # Header, footer, menu, nút nổi: dùng chung toàn site
│   ├── shared/            # UI tái sử dụng không thuộc module nào (Section, ButtonLink...)
│   └── archive/           # Section đang ẩn, giữ lại để dùng sau (README trong đó là danh mục)
├── data/<nhóm>/           # Dữ liệu nghiệp vụ dùng chung nhiều trang: catalog, news, site, pages
│   ├── types.ts           #   Kiểu dữ liệu UI của nhóm
│   ├── cms.ts             #   Lấy từ CMS và đổi sang kiểu UI
│   ├── *.mock.ts          #   Mock khi chưa có CMS (đồng thời là nguồn import_mock)
│   └── index.ts           #   Hàm lấy dữ liệu (CMS, lỗi thì rơi về mock)
├── lib/                   # Hàm hạ tầng dùng chung, không biết gì về trang: cms/client, cms/preview, seo, utils
├── config/                # Hằng số và cấu hình toàn site (navigation, languages, icon...)
├── types/                 # Kiểu dùng chung toàn dự án; cms-schema.d.ts sinh từ openapi (npm run cms:types, đừng sửa tay)
├── i18n/                  # routing, request, navigation (next-intl)
├── hooks/                 # Custom hook dùng chung
└── proxy.ts               # Proxy (thay middleware ở Next 16): locale routing
messages/                  # File dịch vi.json / en.json
```

## Quy ước module hóa

- Cái gì chỉ một trang / tính năng dùng thì nằm trong module đó (`features/<module>/...`); dùng từ hai
  nơi trở lên thì hạ xuống tầng chung (`components/shared`, `data/<nhóm>`, `lib`, `types`).
- Bên ngoài chỉ import module qua `index.ts` (UI) hoặc `server.ts` (dữ liệu phía server); bên trong module
  dùng đường dẫn tương đối. eslint báo lỗi nếu import đi tắt kiểu `@/features/home/data/page`.
- File có `import "server-only"` (lấy dữ liệu CMS, bí mật) chỉ export qua `server.ts`, không qua `index.ts`,
  để component client không kéo nhầm vào gói trình duyệt.
- Page trong `app/` giữ mỏng: lấy dữ liệu qua `server.ts`, ghép section từ `index.ts`.
- Tên file kebab-case (`product-card.tsx`), component PascalCase. Ngoại lệ: file do công cụ sinh
  (`features/capabilities/three/createSwivelLoungeChairModel.ts`, `types/cms-schema.d.ts`).
- Thêm module mới: tạo `features/<tên>/` theo khuôn trên, chỉ tạo thư mục con khi cần.
- Form dùng `react-hook-form` + `zod` (schema đặt cạnh form trong feature).
- Animation dùng `motion` (framer-motion): import từ `motion/react`.
