"use client";

import { useState, type CSSProperties } from "react";

import { useElementWidth } from "@/hooks/useElementWidth";

import { GHOST, MAP, type MapKind } from "./nganh-hot-data";

// "Bản đồ cơn sốt": đường cong kỳ vọng (hype cycle) với 8 ngành đặt lên đó.
// Nút "Tua 4 năm" dời các chấm sang vị trí kịch bản khi khóa 2026 ra trường;
// chấm trượt bằng CSS transition trên `transform` (tôn trọng reduced-motion).

const KIND_COLOR: Record<MapKind, string> = {
  hot: "var(--accent-ink)",
  cold: "var(--bad-ink)",
  ok: "var(--ink-3)",
};

const KIND_TEXT: Record<MapKind, string> = {
  hot: "text-accent-ink",
  cold: "text-bad-ink",
  ok: "text-ink-3",
};

// Hình dạng đường cong: một đỉnh nhọn rồi chữ S leo lên mức bình ổn.
const curve = (u: number) =>
  0.92 * Math.exp(-(((u - 0.24) / 0.1) ** 2)) +
  0.5 / (1 + Math.exp(-(u - 0.66) / 0.06)) +
  0.08;

const HALO = {
  paintOrder: "stroke",
  stroke: "var(--surface)",
  strokeWidth: 4,
  strokeLinejoin: "round",
} as const;

export default function HypeCycleMap() {
  const [tua, setTua] = useState(false);
  const [ref, W] = useElementWidth<HTMLDivElement>();
  const H = W && W < 520 ? 300 : 360;

  return (
    <figure className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          aria-pressed={tua}
          onClick={() => setTua((t) => !t)}
          className="min-h-11 rounded-lg border border-accent px-4 text-sm font-semibold text-accent-ink aria-pressed:bg-accent aria-pressed:text-on-accent"
        >
          Tua 4 năm: khóa 2026 ra trường
        </button>
        <span aria-live="polite" className="text-sm text-ink-3">
          {tua
            ? "Kịch bản 2030: khóa nhập học 2026 ra trường, nếu chu kỳ lặp lại"
            : "Đang xem: tháng 12/2026"}
        </span>
      </div>

      <div ref={ref} className="relative mt-3" style={{ height: H }}>
        {W > 0 && <MapSvg W={W} H={H} tua={tua} />}
      </div>

      <ol className="mt-4 grid gap-3 text-sm text-ink-2 sm:grid-cols-2 sm:gap-x-6">
        {MAP.map((m, i) => (
          <li
            key={m.name}
            className="grid grid-cols-[24px_minmax(0,1fr)] gap-2"
          >
            <span
              className="inline-grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold leading-none text-surface"
              style={{ background: KIND_COLOR[m.kind] }}
            >
              {i + 1}
            </span>
            <span>
              <b className="text-ink">{m.name}</b>
              <span
                className={`ml-1.5 text-xs font-semibold ${KIND_TEXT[m.kind]}`}
              >
                {m.tag}
              </span>
              <br />
              {m.desc}
            </span>
          </li>
        ))}
        <li className="grid grid-cols-[24px_minmax(0,1fr)] gap-2">
          <span className="inline-block h-5 w-5 rounded-full border-2 border-dashed border-ink-3" />
          <span>
            <b className="text-ink">{GHOST.name}</b>
            <span className="ml-1.5 text-xs font-semibold text-ink-3">
              {GHOST.tag}
            </span>
            <br />
            {GHOST.desc}
          </span>
        </li>
      </ol>

      <figcaption className="mt-4 text-xs leading-relaxed text-ink-3">
        Vị trí trên đường cong là đánh giá từ dữ liệu trong bài (điểm chuẩn, số
        trường mở ngành, tin tuyển dụng), không phải số đo. Chế độ &quot;Tua 4
        năm&quot; là kịch bản minh hoạ, không phải dự báo.
      </figcaption>
    </figure>
  );
}

function MapSvg({ W, H, tua }: { W: number; H: number; tua: boolean }) {
  const narrow = W < 520;
  const L = 12;
  const R = 12;
  const T = 34;
  const B = 58;
  const pw = W - L - R;
  const ph = H - T - B;
  const px = (u: number) => L + u * pw;
  const py = (u: number) => T + ph - (curve(u) - 0.05) * ph;
  const r = narrow ? 10 : 12;

  let d = "";
  for (let k = 0; k <= 160; k++) {
    const u = k / 160;
    d += `${k ? "L" : "M"}${px(u).toFixed(1)},${py(u).toFixed(1)}`;
  }

  const phases: [number, string][] =
    W < 640
      ? [
          [0.04, "Tin đồn"],
          [0.24, "Đỉnh"],
          [0.44, "Đáy"],
          [0.64, "Leo lại"],
          [0.96, "Bình ổn"],
        ]
      : [
          [0.02, "Tin đồn, đề án"],
          [0.24, "Đỉnh cơn sốt"],
          [0.44, "Đáy vỡ mộng"],
          [0.64, "Leo dốc lại"],
          [0.98, "Bình ổn"],
        ];

  const dotStyle = (u: number, extra?: CSSProperties): CSSProperties => ({
    transform: `translate(${px(u)}px, ${py(u)}px)`,
    ...extra,
  });

  return (
    <svg
      role="img"
      aria-label="Đường cong cơn sốt với 8 ngành: AI và bán dẫn ở đỉnh, sư phạm và hạt nhân đang lên, CNTT vừa qua đáy, du lịch, ngân hàng, dầu khí ở vùng ổn định"
      width={W}
      height={H}
      className="absolute inset-0 overflow-visible text-[13px]"
    >
      <text x={L} y={T - 14} fill="var(--ink-3)">
        Mức kỳ vọng ↑
      </text>
      <line
        x1={L}
        x2={W - R}
        y1={T + ph + 6}
        y2={T + ph + 6}
        stroke="var(--rule)"
      />
      {[0.33, 0.54, 0.78].map((u) => (
        <line
          key={u}
          x1={px(u)}
          x2={px(u)}
          y1={T}
          y2={T + ph + 6}
          stroke="var(--rule)"
          strokeDasharray="2 4"
        />
      ))}
      <path
        d={d}
        fill="none"
        stroke="var(--ink)"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {phases.map(([u, t], k) => (
        <text
          key={t}
          x={k === 0 ? L : k === 4 ? W - R : px(u)}
          y={T + ph + 30}
          textAnchor={k === 0 ? "start" : k === 4 ? "end" : "middle"}
          fill="var(--ink-3)"
        >
          {t}
        </text>
      ))}

      <g
        className="motion-safe:transition-opacity motion-safe:duration-500"
        style={dotStyle(GHOST.x, { opacity: tua ? 0 : 1 })}
      >
        <circle
          r={r}
          fill="var(--surface)"
          stroke="var(--ink-3)"
          strokeWidth={2}
          strokeDasharray="3 3"
        />
        <text y={r + 18} textAnchor="middle" fill="var(--ink-3)" style={HALO}>
          {GHOST.name}
        </text>
      </g>

      {MAP.map((m, i) => (
        <g
          key={m.name}
          className="motion-safe:transition-transform motion-safe:duration-[900ms] motion-safe:ease-[cubic-bezier(.3,.7,.2,1)]"
          style={dotStyle(tua ? m.x4 : m.x)}
        >
          <circle
            r={r}
            fill={KIND_COLOR[m.kind]}
            stroke="var(--surface)"
            strokeWidth={2}
          />
          <text
            y={4.5}
            textAnchor="middle"
            fill="var(--surface)"
            fontWeight={700}
            fontSize={narrow ? 11 : 13}
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
