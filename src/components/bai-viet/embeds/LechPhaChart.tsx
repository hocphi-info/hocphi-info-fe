"use client";

import { useState } from "react";

import { useElementWidth } from "@/hooks/useElementWidth";

import { ROWS, type EventKind, type MajorRow } from "./nganh-hot-data";

// Biểu đồ "lệch pha": mỗi ngành một dải thời gian 2005–2031. Đường xanh là đầu vào
// (điểm chuẩn / sĩ số), dời được +0..+5 năm bằng thanh trượt để đặt khóa nhập học
// cạnh năm khóa đó ra trường; đường đỏ là thị trường lao động lúc ra trường.
// SVG tự vẽ (không Recharts) vì cần dời trục x của riêng một đường theo state `lag`.

const X0 = 2005;
const X1 = 2031;
const NOW = 2026.92;

// Toạ độ dọc cố định (px) trong mỗi hình.
const HT = 22; // đỉnh vùng đầu vào
const HB = 70; // đáy vùng đầu vào
const EV_Y = 100; // làn chấm sự kiện
const OT = 124; // đỉnh vùng thị trường
const OB = 168; // đáy vùng thị trường

export const EVENT_COLOR: Record<EventKind, string> = {
  down: "var(--bad-ink)",
  up: "var(--good-ink)",
  hype: "var(--accent-ink)",
  flat: "var(--ink-3)",
};

// Chữ trong SVG có viền màu nền để đọc được khi đè lên đường kẻ.
const HALO = {
  paintOrder: "stroke",
  stroke: "var(--surface)",
  strokeWidth: 4,
  strokeLinejoin: "round",
} as const;

export default function LechPhaChart() {
  const [lag, setLag] = useState(4);

  return (
    <figure className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rule pb-3">
        <label
          htmlFor="lech-pha-lag"
          className="text-sm font-semibold text-ink"
        >
          Dời đầu vào tới năm ra trường
        </label>
        <input
          id="lech-pha-lag"
          type="range"
          min={0}
          max={5}
          step={1}
          value={lag}
          onChange={(e) => setLag(Number(e.target.value))}
          className="h-11 w-full max-w-56 accent-accent"
        />
        <output
          htmlFor="lech-pha-lag"
          className="font-bold tabular-nums text-accent-ink"
        >
          +{lag} năm
        </output>
        <div className="flex gap-2">
          {[
            [0, "Lúc nộp hồ sơ"],
            [4, "Lúc ra trường"],
          ].map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={lag === v}
              onClick={() => setLag(v as number)}
              className="min-h-11 rounded-lg border border-accent px-3 text-sm font-semibold text-accent-ink aria-pressed:bg-accent aria-pressed:text-on-accent"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-3">
        <li className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-3.5 rounded-sm bg-accent-ink" />
          Đầu vào, mỗi ngành một thang
        </li>
        <li className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-3.5 rounded-sm bg-bad-ink" />
          Thị trường lúc ra trường
        </li>
        <li className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-3.5 rounded-sm border border-dashed border-accent bg-accent-bg" />
          Khóa nhập học lúc ngành nóng nhất
        </li>
        <li className="flex items-center gap-1.5">
          <EventDot kind="down" n={1} /> tin xấu
          <EventDot kind="up" n={2} /> tin tốt
          <EventDot kind="hype" n={3} /> tin thổi phồng
        </li>
      </ul>

      {ROWS.map((row) => (
        <MajorRowView key={row.name} row={row} lag={lag} />
      ))}

      <figcaption className="mt-4 text-xs leading-relaxed text-ink-3">
        Điểm chuẩn mỗi năm còn phụ thuộc độ khó đề thi và phương thức xét tuyển,
        nên dải dầu khí dùng khoảng cách tới ngành cao nhất cùng trường. Điểm
        Bách khoa Hà Nội từ 2025 đã quy đổi giữa các phương thức. Số sa thải là
        số toàn cầu của layoffs.fyi.
      </figcaption>
    </figure>
  );
}

function EventDot({ kind, n }: { kind: EventKind; n: number }) {
  return (
    <span
      className="inline-grid h-5 w-5 flex-none place-items-center rounded-full text-[11px] font-bold leading-none text-surface"
      style={{ background: EVENT_COLOR[kind] }}
    >
      {n}
    </span>
  );
}

function MajorRowView({ row, lag }: { row: MajorRow; lag: number }) {
  const [ref, W] = useElementWidth<HTMLDivElement>();
  const hasLine = Boolean(row.out || row.future);
  const H = hasLine ? 200 : 140;
  const [a, b] = row.peak;

  return (
    <div className="border-b border-rule py-5 last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-base font-bold text-ink">{row.name}</h3>
        <span className="text-sm font-semibold text-accent-ink">
          {lag
            ? `Khóa nhập học ${a}–${b} ra trường ${a + 4}–${b + 4}`
            : `Khóa nhập học lúc nóng nhất: ${a}–${b}`}
        </span>
      </div>
      <p className="mt-1 text-xs text-ink-3">
        {row.sub}
        {row.out ? ` Thị trường: ${row.out.cap}.` : ""}
      </p>
      <div ref={ref} className="relative mt-2" style={{ height: H }}>
        {W > 0 && <RowSvg row={row} lag={lag} W={W} H={H} />}
      </div>
      <ol className="mt-2 grid gap-1.5 text-sm text-ink-2 sm:grid-cols-2 sm:gap-x-6">
        {row.ev.map((e, j) => (
          <li key={j} className="flex items-baseline gap-2">
            <EventDot kind={e[1]} n={j + 1} />
            <span>
              <b className="text-ink">{e[0]}</b> {e[2]}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function RowSvg({
  row,
  lag,
  W,
  H,
}: {
  row: MajorRow;
  lag: number;
  W: number;
  H: number;
}) {
  const narrow = W < 520;
  const L = 4;
  const R = narrow ? 22 : 40;
  const x = (year: number) => L + ((year - X0) / (X1 - X0)) * (W - L - R);
  const hasLine = Boolean(row.out || row.future);
  const axisY = H - 4;
  const gridBottom = hasLine ? OB + 4 : EV_Y + 14;
  const ticks = narrow
    ? [2010, 2020, 2030]
    : [2005, 2010, 2015, 2020, 2025, 2030];
  const [a, b] = row.peak;
  const nowX = x(NOW);

  // Số thứ tự chấm sự kiện cùng năm được xếp lệch sang phải.
  const seen: Record<number, number> = {};
  const events = row.ev.map((e, j) => {
    seen[e[0]] = (seen[e[0]] ?? 0) + 1;
    return {
      cx: x(e[0] + 0.5) + (seen[e[0]] - 1) * (narrow ? 14 : 22),
      kind: e[1],
      n: j + 1,
    };
  });

  return (
    <svg
      role="img"
      aria-label={`${row.name}: đầu vào so với thị trường lao động`}
      width={W}
      height={H}
      className="absolute inset-0 overflow-visible text-[13px]"
    >
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={x(t)}
            x2={x(t)}
            y1={HT - 14}
            y2={gridBottom}
            stroke="var(--rule)"
          />
          <text x={x(t)} y={axisY} textAnchor="middle" fill="var(--ink-3)">
            {t}
          </text>
        </g>
      ))}
      <line
        x1={nowX}
        x2={nowX}
        y1={HT - 14}
        y2={gridBottom}
        stroke="var(--ink-3)"
        strokeDasharray="3 3"
      />
      {!narrow && (
        <text x={nowX + 4} y={HT - 6} fill="var(--ink-3)">
          nay
        </text>
      )}

      {/* Khóa nhập học lúc ngành nóng nhất, dời theo lag */}
      <rect
        x={x(a + lag)}
        y={HT - 14}
        width={x(b + lag + 1) - x(a + lag)}
        height={gridBottom - HT + 14}
        fill="var(--accent-bg)"
        fillOpacity={0.7}
        stroke="var(--accent)"
        strokeDasharray="2 3"
        style={{ transition: "x .35s ease" }}
      />

      {row.future && <FutureZone x={x} future={row.future} narrow={narrow} />}
      {row.hype && <HypeLine x={x} lag={lag} s={row.hype} />}
      {row.band && <HypeBand x={x} lag={lag} band={row.band} />}
      {row.out && <OutLine x={x} out={row.out} narrow={narrow} />}

      {events.map((e) => (
        <g key={e.n}>
          <circle
            cx={e.cx}
            cy={EV_Y}
            r={narrow ? 8 : 10}
            fill={EVENT_COLOR[e.kind]}
          />
          <text
            x={e.cx}
            y={EV_Y + 4.5}
            textAnchor="middle"
            fill="var(--surface)"
            fontWeight={700}
            fontSize={narrow ? 11 : 13}
          >
            {e.n}
          </text>
        </g>
      ))}
    </svg>
  );
}

type XScale = (year: number) => number;

function HypeLine({
  x,
  lag,
  s,
}: {
  x: XScale;
  lag: number;
  s: NonNullable<MajorRow["hype"]>;
}) {
  const vs = s.pts.map((p) => p[1]);
  const mn = Math.min(...vs);
  const mx = Math.max(...vs);
  const pad = (mx - mn) * 0.08 || 1;
  const y = (v: number) =>
    HB - ((v - mn + pad) / (mx - mn + 2 * pad)) * (HB - HT);
  const d = s.pts
    .map((p, k) => `${k ? "L" : "M"}${x(p[0] + lag)},${y(p[1])}`)
    .join("");

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke="var(--accent-ink)"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {s.pts.map((p) => (
        <circle
          key={p[0]}
          cx={x(p[0] + lag)}
          cy={y(p[1])}
          r={3.5}
          fill="var(--accent-ink)"
        />
      ))}
      {s.marks.map((m) => {
        const p = s.pts.find((q) => q[0] === m)!;
        const yv = y(p[1]);
        const above = yv < (HT + HB) / 2;
        return (
          <text
            key={m}
            x={x(p[0] + lag)}
            y={above ? yv - 9 : yv + 18}
            textAnchor="middle"
            fill="var(--ink)"
            fontWeight={600}
            style={HALO}
          >
            {s.fmt(p[1])}
          </text>
        );
      })}
    </g>
  );
}

function HypeBand({
  x,
  lag,
  band,
}: {
  x: XScale;
  lag: number;
  band: NonNullable<MajorRow["band"]>;
}) {
  const mx = Math.max(...band.pts.flatMap((p) => [p[1], p[2]]));
  const y = (v: number) => HB - (v / mx) * (HB - HT);
  const top = band.pts.map((p) => `${x(p[0] + lag)},${y(p[2])}`);
  const bottom = [...band.pts]
    .reverse()
    .map((p) => `${x(p[0] + lag)},${y(p[1])}`);

  return (
    <g>
      <polygon
        points={[...top, ...bottom].join(" ")}
        fill="var(--accent-ink)"
        fillOpacity={0.35}
        stroke="var(--accent-ink)"
        strokeWidth={2}
      />
      {band.labels.map(([yr, t]) => (
        <text
          key={yr}
          x={x(yr + lag)}
          y={HT - 4}
          textAnchor="middle"
          fill="var(--ink)"
          style={HALO}
        >
          {t}
        </text>
      ))}
    </g>
  );
}

function OutLine({
  x,
  out,
  narrow,
}: {
  x: XScale;
  out: NonNullable<MajorRow["out"]>;
  narrow: boolean;
}) {
  const p = out.pts;
  const vs = p.map((q) => q[1]);
  const mn = Math.min(0, ...vs);
  const mx = Math.max(...vs);
  const y = (v: number) => OB - ((v - mn) / (mx - mn)) * (OB - OT);
  const line = p
    .map((q, k) => `${k ? "L" : "M"}${x(q[0])},${y(q[1])}`)
    .join("");
  const area = `M${x(p[0][0])},${OB}${p.map((q) => `L${x(q[0])},${y(q[1])}`).join("")}L${x(p[p.length - 1][0])},${OB}Z`;
  const marks = narrow ? out.marks.slice(-1) : out.marks;

  return (
    <g>
      <path d={area} fill="var(--bad-bg)" />
      <path
        d={line}
        fill="none"
        stroke="var(--bad-ink)"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {marks.map((m) => {
        const q = p.find((z) => z[0] === m)!;
        const yv = y(q[1]);
        return (
          <g key={m}>
            <circle cx={x(q[0])} cy={yv} r={3.5} fill="var(--bad-ink)" />
            <text
              x={x(q[0])}
              y={yv < OT + 16 ? yv + 18 : yv - 8}
              textAnchor="middle"
              fill="var(--ink)"
              fontWeight={600}
              style={HALO}
            >
              {out.fmt(q[1])}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function FutureZone({
  x,
  future,
  narrow,
}: {
  x: XScale;
  future: [number, number];
  narrow: boolean;
}) {
  const fx = x(future[0]);
  const fw = x(future[1]) - fx;
  const cy = (OT + OB) / 2 + 5;
  return (
    <g>
      <rect x={fx} y={OT} width={fw} height={OB - OT} fill="var(--bad-bg)" />
      <text
        x={fx + fw / 2}
        y={cy}
        textAnchor="middle"
        fontSize={18}
        fontWeight={700}
        fill="var(--bad-ink)"
      >
        ?
      </text>
      {!narrow && (
        <text
          x={fx - 6}
          y={cy}
          textAnchor="end"
          fill="var(--ink-3)"
          style={HALO}
        >
          khóa 2024–26 ra trường
        </text>
      )}
    </g>
  );
}
