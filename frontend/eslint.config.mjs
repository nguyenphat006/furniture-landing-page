import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Module trong src/features chỉ dùng qua cửa ngõ: index.ts (UI), server.ts (dữ liệu chỉ phía server),
  // dev.ts (trang dev). Bên trong module dùng đường dẫn tương đối. Xem README "Cấu trúc thư mục".
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/archive/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/features/*/*",
                "!@/features/*/server",
                "!@/features/*/dev",
              ],
              message:
                "Import module qua cửa ngõ: @/features/<module> (UI), @/features/<module>/server (dữ liệu phía server) hoặc /dev.",
            },
            {
              group: ["@/lib/cms/schema", "**/cms/schema"],
              message: "Kiểu API nằm ở @/types/cms-schema.",
            },
          ],
        },
      ],
    },
  },
  // Tầng dưới không phụ thuộc tầng trên: lib, data, config, types, i18n không import features
  {
    files: [
      "src/lib/**/*.{ts,tsx}",
      "src/data/**/*.{ts,tsx}",
      "src/config/**/*.{ts,tsx}",
      "src/types/**/*.{ts,tsx}",
      "src/i18n/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*", "@/features/**", "@/app/**"],
              message:
                "lib / data / config / types / i18n là tầng dùng chung, không được import từ features hay app.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Model 3D do img2threejs sinh ra từ spec (3d/swivel-chair/rebuild.py) — không sửa tay
    "src/features/capabilities/three/createSwivelLoungeChairModel.ts",
  ]),
]);

export default eslintConfig;
