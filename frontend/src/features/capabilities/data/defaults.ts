import type { OemOwner, PageBlock } from "@/data/pages/types";
import type messages from "../../../../messages/vi.json";

/*
 * Nội dung mặc định trang Năng lực (2026-11-11) dựng từ messages + ảnh/số liệu dưới đây. Dùng cho mock
 * khi chưa có CMS và là nguồn để backend/scripts/export_frontend_mock.mjs sinh dữ liệu ban đầu
 * (apps/pages, `import_pages`). FAQ không nằm ở đây: mock lấy từ getCapabilitiesFaq, CMS dùng Section
 * dùng chung "Câu hỏi thường gặp".
 */

type CapMessages = (typeof messages)["CapabilitiesPage"];

/** Số liệu dải con số: 2010, 28.000 m², 370 nhân sự lấy từ nội dung About; 100+ container do BFC cung cấp */
const CAPACITY: {
  key: keyof CapMessages["capacity"]["items"];
  vi: string;
  en: string;
  sinceYear?: number;
}[] = [
  { key: "years", vi: "+", en: "+", sinceYear: 2010 },
  { key: "area", vi: "28.000 m²", en: "28,000 m²" },
  { key: "employees", vi: "370", en: "370" },
  { key: "containers", vi: "100+", en: "100+" },
];

/** Ảnh từng xưởng (cùng thứ tự với workshopDefs trong ./structure) */
const WORKSHOP_IMAGES: Record<string, string[]> = {
  woodworking: ["Slideshow_Teak_8.JPG", "Slideshow_Teak_7.JPG"],
  aluminum: [
    "Slideshow_Alu_7.jpg",
    "Slideshow_Alu_5.jpg",
    "Slideshow_Alu_6.jpg",
  ],
  // Ảnh duy nhất, cần chụp dây chuyền tiền xử lý
  powderCoating: ["Slideshow_Alu_3.JPG"],
  weaving: ["Slideshow_Wicker_2.png", "Slideshow_Rope_2.jpg"],
  // Ảnh xưởng may nệm chưa có, tạm dùng ảnh nhà máy
  upholstery: ["Slideshow_1_10.jpg", "Slideshow_1_4_2.jpg"],
  packing: ["Slideshow_1_2.png", "Slideshow_1_7.jpg"],
};

const SURFACE_IMAGE = "Slideshow_Alu_1.png";
const SURFACE_STAGES = ["1", "2", "3", "4", "5", "6"] as const;

/** Ảnh tạm 3 khâu QC: kiểm phôi gỗ, kiểm khung trong xưởng, thùng hàng cạnh container */
const QC_ITEMS = [
  { key: "1", image: "Slideshow_Teak_2.jpg" },
  { key: "2", image: "Slideshow_1_3.jpg" },
  { key: "3", image: "Slideshow_1_2.png" },
] as const;

const OEM_PHASES: {
  key: "quote" | "sample" | "production";
  image: string;
  steps: { key: keyof CapMessages["oemProcess"]["steps"]; owner: OemOwner }[];
}[] = [
  {
    key: "quote",
    image: "Slideshow_Teak_8.JPG",
    steps: [
      { key: "1", owner: "you" },
      { key: "2", owner: "bfc" },
    ],
  },
  {
    key: "sample",
    image: "Slideshow_1_4_2.jpg",
    steps: [
      { key: "3", owner: "bfc" },
      { key: "4", owner: "you" },
    ],
  },
  {
    key: "production",
    image: "Slideshow_Teak_5.JPG",
    steps: [
      { key: "5", owner: "bfc" },
      { key: "6", owner: "bfc" },
    ],
  },
];

const WORKSHOPS = [
  "woodworking",
  "aluminum",
  "powderCoating",
  "weaving",
  "upholstery",
  "packing",
] as const;

const asset = (file: string) => `/Assets/${file}`;

/** Các section trang Năng lực theo thứ tự mặc định (chưa gồm FAQ) */
export function capabilitiesBlocks(
  m: CapMessages,
  locale: string,
): PageBlock[] {
  return [
    {
      id: "mock-capacity",
      type: "capacity",
      value: {
        items: CAPACITY.map((c) => ({
          value: locale === "vi" ? c.vi : c.en,
          sinceYear: c.sinceYear ?? null,
          label: m.capacity.items[c.key].label,
          desc: m.capacity.items[c.key].desc,
        })),
      },
    },
    {
      id: "mock-workshops",
      type: "workshops",
      value: {
        kicker: m.workshops.kicker,
        title: m.workshops.title,
        items: WORKSHOPS.map((key) => {
          const w = m.workshops.items[key];
          return {
            receives: w.receives,
            name: w.name,
            summary: w.summary,
            ops: [...w.ops],
            images: WORKSHOP_IMAGES[key].map(asset),
            handoverTo: w.handoverTo,
            handoverState: w.handoverState,
          };
        }),
      },
    },
    {
      id: "mock-surface",
      type: "surface",
      value: {
        kicker: m.surface.kicker,
        title: m.surface.title,
        stages: SURFACE_STAGES.map((k) => ({
          name: m.surface.stages[k].name,
          desc: m.surface.stages[k].desc,
        })),
        result: m.surface.result,
        image: asset(SURFACE_IMAGE),
        imageCaption: m.surface.imageCaption,
      },
    },
    {
      id: "mock-quality",
      type: "quality",
      value: {
        kicker: m.qc.kicker,
        title: m.qc.title,
        chips: [m.qc.chips.custom, m.qc.chips.thirdParty],
        items: QC_ITEMS.map(({ key, image }) => ({
          name: m.qc.items[key].name,
          desc: m.qc.items[key].desc,
          image: asset(image),
        })),
      },
    },
    {
      id: "mock-certifications",
      type: "certifications",
      value: { kicker: m.qc.certs.kicker, title: m.qc.certs.heading },
    },
    {
      id: "mock-oem",
      type: "oem",
      value: {
        kicker: m.oemProcess.kicker,
        title: m.oemProcess.title,
        buttonLabel: "",
        phases: OEM_PHASES.map((phase) => ({
          name: m.oemProcess.phases[phase.key],
          image: asset(phase.image),
          steps: phase.steps.map(({ key, owner }) => ({
            name: m.oemProcess.steps[key].name,
            desc: m.oemProcess.steps[key].desc,
            owner,
          })),
        })),
      },
    },
  ];
}
