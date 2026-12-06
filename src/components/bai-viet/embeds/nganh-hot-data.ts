// Dữ liệu cho 2 biểu đồ của bài "nganh-hot-ra-truong-that-nghiep".
// Nguồn của từng con số nằm trong front matter `sources` của bài
// (content/bai-viet/nganh-hot-ra-truong-that-nghiep/index.md).

export type EventKind = "down" | "up" | "hype" | "flat";

/** [năm, loại tin, mô tả] */
export type MajorEvent = [number, EventKind, string];

export interface Series {
  pts: [number, number][];
  /** Những năm được ghi nhãn số trên đường. */
  marks: number[];
  fmt: (v: number) => string;
}

export interface MajorRow {
  name: string;
  /** Khóa nhập học lúc ngành nóng nhất: [năm đầu, năm cuối]. */
  peak: [number, number];
  sub: string;
  /** Đầu vào dạng đường (điểm chuẩn…). */
  hype?: Series;
  /** Đầu vào dạng dải khoảng (sĩ số/khóa): [năm, thấp, cao]. */
  band?: { pts: [number, number, number][]; labels: [number, string][] };
  /** Thị trường lao động lúc ra trường. */
  out?: Series & { cap: string };
  /** Khóa chưa ra trường: vùng dấu hỏi. */
  future?: [number, number];
  ev: MajorEvent[];
}

const vn = (v: number) => String(Math.round(v * 100) / 100).replace(".", ",");

const BRENT: [number, number][] = [
  [2005, 54.57],
  [2006, 65.16],
  [2007, 72.44],
  [2008, 96.94],
  [2009, 61.74],
  [2010, 79.61],
  [2011, 111.26],
  [2012, 111.63],
  [2013, 108.56],
  [2014, 98.97],
  [2015, 52.32],
  [2016, 43.64],
  [2017, 54.13],
  [2018, 71.34],
  [2019, 64.3],
  [2020, 41.96],
  [2021, 70.86],
  [2022, 100.93],
  [2023, 82.49],
  [2024, 80.52],
  [2025, 69.14],
];

export const ROWS: MajorRow[] = [
  {
    name: "Dầu khí",
    peak: [2012, 2014],
    sub: "Đầu vào: điểm chuẩn nhóm Địa chất – Dầu khí, Bách khoa TP.HCM, kém ngành cao nhất trường bao nhiêu điểm (0 là đứng đầu).",
    hype: {
      pts: [
        [2008, -4],
        [2009, -3],
        [2010, -2],
        [2012, 0],
        [2013, -0.5],
        [2014, 0],
        [2015, -0.75],
        [2016, -5.5],
        [2017, -4.5],
        [2018, -4],
        [2020, -4.25],
      ],
      marks: [2014, 2016],
      fmt: (v) => (v === 0 ? "đứng đầu" : "−" + vn(-v)),
    },
    out: {
      pts: BRENT,
      marks: [2012, 2016],
      fmt: (v) => Math.round(v) + " USD",
      cap: "giá dầu Brent, USD/thùng",
    },
    ev: [
      [
        2015,
        "down",
        "Vietsovpetro cắt 400 chức danh, có người giảm tới 50% thu nhập",
      ],
      [
        2016,
        "down",
        "Vietsovpetro cắt hơn 500 người, PTSC M&C hơn 2.000 người phải nghỉ",
      ],
    ],
  },
  {
    name: "Tài chính – Ngân hàng",
    peak: [2007, 2008],
    sub: "Đầu vào: điểm chuẩn ngành Tài chính – Ngân hàng, Học viện Ngân hàng, khối A.",
    hype: {
      pts: [
        [2007, 23],
        [2008, 24],
        [2009, 22],
        [2013, 20.5],
        [2014, 19],
      ],
      marks: [2008, 2014],
      fmt: (v) => vn(v) + " điểm",
    },
    ev: [
      [
        2012,
        "down",
        "Đề án 254 sáp nhập ngân hàng, từ 42 còn 35 ngân hàng thương mại",
      ],
      [2012, "down", "Maritime Bank chia tay 1.060 nhân viên"],
      [
        2013,
        "down",
        "ACB mất hơn 1.100 người, ACB và Eximbank giảm lương 20–30%",
      ],
      [
        2014,
        "down",
        "29–32 nghìn cử nhân/năm, chỉ 15–20 nghìn được tuyển; ~40% dự báo làm trái ngành",
      ],
      [2019, "up", "Ngân hàng tuyển lại hàng nghìn người"],
      [2024, "down", "8 ngân hàng cắt khoảng 2.500 người khi số hoá"],
    ],
  },
  {
    name: "Điện hạt nhân",
    peak: [2010, 2014],
    sub: "Đầu vào: số sinh viên Kỹ thuật hạt nhân mỗi khóa ở Bách khoa Hà Nội (khoảng).",
    band: {
      pts: [
        [2008, 30, 60],
        [2016, 30, 60],
        [2016.01, 20, 30],
        [2024, 20, 30],
      ],
      labels: [
        [2012, "30–60 SV/khóa"],
        [2020, "20–30"],
      ],
    },
    ev: [
      [2009, "up", "Quốc hội duyệt dự án Ninh Thuận"],
      [
        2010,
        "hype",
        "Đề án 1558: 2.400 kỹ sư đến 2020; 460 người được cử đi học",
      ],
      [2016, "down", "22/11: Quốc hội dừng dự án"],
      [
        2017,
        "flat",
        "Khóa MEPhI đầu tiên (28 người) tốt nghiệp; sau này chỉ 163/403 làm cho EVN",
      ],
      [2024, "up", "30/11: tái khởi động, cần gần 4.000 người đến 2030"],
      [2025, "down", "Nhật rút khỏi Ninh Thuận 2"],
      [
        2026,
        "up",
        "Ký hiệp định với Nga cho Ninh Thuận 1; điểm Kỹ thuật hạt nhân lên 26,54",
      ],
    ],
  },
  {
    name: "CNTT",
    peak: [2020, 2022],
    sub: "Đầu vào: điểm chuẩn Khoa học máy tính (IT1), Bách khoa Hà Nội, thi tốt nghiệp THPT.",
    hype: {
      pts: [
        [2018, 25],
        [2019, 27.42],
        [2020, 29.04],
        [2021, 28.43],
        [2023, 29.42],
        [2024, 28.53],
        [2025, 29.19],
        [2026, 29.27],
      ],
      marks: [2018, 2020],
      fmt: vn,
    },
    out: {
      pts: [
        [2022, 153.16],
        [2023, 262.735],
        [2024, 152.9],
        [2025, 123],
      ],
      marks: [2023, 2025],
      fmt: (v) => Math.round(v) + " nghìn",
      cap: "số người bị sa thải trong ngành công nghệ toàn cầu, nghìn người (layoffs.fyi)",
    },
    ev: [
      [2020, "hype", "TopDev: Việt Nam thiếu 400–500 nghìn lập trình viên"],
      [
        2022,
        "down",
        "Meta cắt 11.000 người vì tuyển quá tay thời dịch; ChatGPT ra đời",
      ],
      [2023, "down", "Việt Nam: 79% doanh nghiệp cắt ngân sách tuyển IT"],
      [2024, "down", "60% người bị cho nghỉ năm 2023 chưa có việc"],
      [2025, "down", "20,2% doanh nghiệp không tuyển vì AI đã tăng năng suất"],
      [2026, "flat", "Tuyển lại, nhưng chỉ người có kinh nghiệm"],
    ],
  },
  {
    name: "Bán dẫn – vi mạch",
    peak: [2024, 2026],
    sub: "Đầu vào: điểm chuẩn Vi điện tử & nano, Bách khoa Hà Nội.",
    hype: {
      pts: [
        [2023, 26.18],
        [2024, 27.64],
        [2025, 28.25],
      ],
      marks: [2023, 2025],
      fmt: vn,
    },
    future: [2028, 2031],
    ev: [
      [2024, "hype", "QĐ 1017: ít nhất 50.000 nhân lực đến 2030"],
      [
        2025,
        "flat",
        "Cả nước có khoảng 7.000 kỹ sư thiết kế chip; đã thừa thiết kế vật lý",
      ],
      [2026, "up", "Viettel khởi công nhà máy chip, sản xuất thử cuối 2027"],
    ],
  },
];

export type MapKind = "hot" | "cold" | "ok";

export interface MapDot {
  name: string;
  kind: MapKind;
  tag: string;
  /** Vị trí trên đường cong (0..1), tháng 12/2026. */
  x: number;
  /** Vị trí theo kịch bản "tua 4 năm". */
  x4: number;
  desc: string;
}

export const MAP: MapDot[] = [
  {
    name: "AI – Khoa học dữ liệu",
    kind: "hot",
    tag: "Đỉnh",
    x: 0.26,
    x4: 0.52,
    desc: "UIT lấy 30/30 năm 2026, lần đầu trong lịch sử trường. Khoa học dữ liệu và AI của Bách khoa Hà Nội 29,54 điểm, vượt Khoa học máy tính.",
  },
  {
    name: "Bán dẫn – vi mạch",
    kind: "hot",
    tag: "Sắp tới đỉnh",
    x: 0.2,
    x4: 0.46,
    desc: "Mục tiêu 50.000 người, 53 chương trình ở 25 cơ sở, trong khi cả nước có khoảng 7.000 kỹ sư thiết kế chip.",
  },
  {
    name: "Sư phạm",
    kind: "hot",
    tag: "Sốt lại nhờ chính sách",
    x: 0.155,
    x4: 0.36,
    desc: "Từ thừa giáo viên (2016–2017) sang 50 ngành từ 28 điểm (2025) nhờ miễn học phí. Khác các ngành khác ở chỗ đang thiếu 104.516 giáo viên thật.",
  },
  {
    name: "Điện hạt nhân, vòng 2",
    kind: "hot",
    tag: "Đang lên lần nữa",
    x: 0.11,
    x4: 0.31,
    desc: "Tái khởi động 11/2024, điểm Bách khoa Hà Nội 22,31 → 26,54, có trợ cấp cho người cam kết làm nhà máy. Nhật đã rút khỏi Ninh Thuận 2.",
  },
  {
    name: "CNTT – lập trình",
    kind: "cold",
    tag: "Vừa qua đáy",
    x: 0.5,
    x4: 0.66,
    desc: "Lên đỉnh 2020–2022, sa thải 2023–2024, AI thay việc junior. Năm 2026 tuyển lại nhưng chọn người có kinh nghiệm.",
  },
  {
    name: "Du lịch – khách sạn",
    kind: "ok",
    tag: "Đã hồi",
    x: 0.72,
    x4: 0.8,
    desc: "COVID-19 làm ~39% lao động mất việc, rồi 2022 lại thiếu người.",
  },
  {
    name: "Tài chính – Ngân hàng",
    kind: "ok",
    tag: "Bình ổn, thừa ở cửa vào",
    x: 0.82,
    x4: 0.87,
    desc: "Hết thời hoàng kim 2012–2014, tuyển lại 2019, cắt người khi số hoá năm 2024.",
  },
  {
    name: "Dầu khí",
    kind: "ok",
    tag: "Bình ổn, ít người chọn",
    x: 0.93,
    x4: 0.96,
    desc: "Điểm 17–20 nhưng 89–100% có việc sau một năm ở ba trường đào tạo.",
  },
];

export const GHOST = {
  x: 0.42,
  name: "Hạt nhân 2016",
  tag: "Vòng 1",
  desc: "Quốc hội dừng dự án. Phần lớn người đã được đào tạo chuyển nghề hoặc ra nước ngoài.",
};
