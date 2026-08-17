import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { I } from "./icons";

/* ---------------- Logo ---------------- */

export function Logo({ dark = false, small = false }: { dark?: boolean; small?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${small ? "" : ""}`}>
      <svg viewBox="0 0 32 32" className={small ? "w-7 h-7" : "w-8 h-8"} aria-hidden="true">
        <rect width="32" height="32" rx="7" fill={dark ? "#2C2832" : "#1D1A23"} />
        <path d="M7 10h13a3 3 0 0 1 0 6H7" fill="none" stroke="#D0BCFF" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M25 16H12a3 3 0 0 0 0 6h13" fill="none" stroke="#ADC6FF" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span
        className={`font-display font-bold tracking-tight leading-none ${small ? "text-lg" : "text-xl"} ${dark ? "text-foam" : "text-ink"}`}
      >
        telar
      </span>
    </span>
  );
}

/* ---------------- Scroll reveal ---------------- */

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("is-in");
            obs.disconnect();
          }
        });
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ---------------- Badges ---------------- */

const tones: Record<string, string> = {
  green: "bg-foam text-moss border-moss/25",
  amber: "bg-amber/15 text-amberd border-amber/35",
  red: "bg-clay/10 text-clay border-clay/30",
  gray: "bg-tx/5 text-mut border-tx/10",
  dark: "bg-mint/15 text-mint border-mint/25",
};

export function Badge({
  tone = "gray",
  children,
  dot = false,
}: {
  tone?: keyof typeof tones;
  children: ReactNode;
  dot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-semibold tracking-wide whitespace-nowrap ${tones[tone]}`}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/* ---------------- Stat card ---------------- */

export function Stat({
  label,
  value,
  delta,
  up = true,
  children,
}: {
  label: string;
  value: string;
  delta?: string;
  up?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="bg-card border border-line rounded-lg p-5 hover:shadow-lift transition-shadow duration-300">
      <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-mut">{label}</div>
      <div className="flex items-end justify-between mt-2 gap-3">
        <div className="font-display text-[26px] font-bold text-ink leading-none tabular-nums">{value}</div>
        {delta && (
          <span className={`text-[11.5px] font-semibold ${up ? "text-moss" : "text-clay"}`}>
            {up ? "▲" : "▼"} {delta}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

/* ---------------- Modal ---------------- */

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center p-4 sm:p-8 overflow-y-auto">
      <div className="fixed inset-0 bg-ink/55 anim-fade-in" onClick={onClose} />
      <div
        className={`relative bg-card border border-line rounded-xl shadow-pop w-full ${wide ? "max-w-2xl" : "max-w-md"} anim-fade-up my-auto`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h3 className="font-display font-bold text-lg text-ink">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-mut hover:text-ink hover:bg-tx/5 transition-colors"
            aria-label="Cerrar"
          >
            <I name="x" className="w-4.5 h-4.5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Toggle ---------------- */

export function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label?: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label ?? "toggle"}
      onClick={onChange}
      className={`relative w-10 h-[22px] rounded-full transition-colors duration-200 shrink-0 ${on ? "bg-moss" : "bg-tx/20"}`}
    >
      <span
        className={`absolute top-[3px] w-4 h-4 rounded-full bg-card shadow transition-transform duration-200 ${on ? "translate-x-[21px]" : "translate-x-[3px]"}`}
      />
    </button>
  );
}

/* ---------------- Charts (SVG propios) ---------------- */

export function Spark({
  data,
  w = 120,
  h = 34,
  stroke = "var(--color-moss)",
}: {
  data: number[];
  w?: number;
  h?: number;
  stroke?: string;
}) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - 3 - ((v - min) / (max - min || 1)) * (h - 8)}`)
    .join(" ");
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline points={pts} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle
        cx={w}
        cy={h - 3 - ((data[data.length - 1] - min) / (max - min || 1)) * (h - 8)}
        r="2.6"
        fill={stroke}
      />
    </svg>
  );
}

export function AreaChart({
  data,
  labels,
  height = 190,
  stroke = "var(--color-moss)",
  format = (n: number) => String(n),
}: {
  data: number[];
  labels?: string[];
  height?: number;
  stroke?: string;
  format?: (n: number) => string;
}) {
  const w = 600;
  const pad = 8;
  const max = Math.max(...data) * 1.1;
  const min = 0;
  const X = (i: number) => pad + (i / (data.length - 1)) * (w - pad * 2);
  const Y = (v: number) => height - 24 - ((v - min) / (max - min)) * (height - 44);
  const line = data.map((v, i) => `${i === 0 ? "M" : "L"}${X(i)},${Y(v)}`).join(" ");
  const area = `${line} L${X(data.length - 1)},${height - 22} L${X(0)},${height - 22} Z`;
  const gid = useRef(`g${Math.random().toString(36).slice(2, 8)}`).current;
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${w} ${height}`}
        className="w-full"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * w;
          setHover(Math.round(((x - pad) / (w - pad * 2)) * (data.length - 1)));
        }}
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1={pad}
            x2={w - pad}
            y1={Y(max * f * 0.9)}
            y2={Y(max * f * 0.9)}
            stroke="var(--color-line)"
            strokeDasharray="3 5"
          />
        ))}
        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        {hover !== null && data[hover] !== undefined && (
          <g>
            <line x1={X(hover)} x2={X(hover)} y1={12} y2={height - 22} stroke={stroke} strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={X(hover)} cy={Y(data[hover])} r="4.5" fill={stroke} stroke="var(--color-card)" strokeWidth="2" />
          </g>
        )}
        {labels &&
          labels.map((l, i) => (
            <text key={l + i} x={X(i)} y={height - 6} textAnchor="middle" fontSize="10" fill="var(--color-mut)" fontFamily="var(--font-mono)">
              {l}
            </text>
          ))}
      </svg>
      {hover !== null && data[hover] !== undefined && (
        <div
          className="absolute -top-1 pointer-events-none bg-ink text-foam text-[11px] font-mono px-2.5 py-1 rounded-md shadow-pop"
          style={{ left: `calc(${(X(hover) / w) * 100}% - 30px)` }}
        >
          {format(data[hover])}
        </div>
      )}
    </div>
  );
}

export function Donut({
  segments,
  size = 130,
  label,
  sub,
}: {
  segments: { value: number; color: string }[];
  size?: number;
  label: string;
  sub: string;
}) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  const r = 40;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 100 100" style={{ width: size, height: size }} className="-rotate-90 shrink-0">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-line)" strokeWidth="12" />
        {segments.map((s, i) => {
          const frac = s.value / total;
          const el = (
            <circle
              key={i}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="12"
              strokeDasharray={`${frac * c - 2} ${c - frac * c + 2}`}
              strokeDashoffset={-acc * c}
              strokeLinecap="butt"
            />
          );
          acc += frac;
          return el;
        })}
      </svg>
      <div>
        <div className="font-display text-2xl font-bold text-ink leading-none">{label}</div>
        <div className="text-xs text-mut mt-1">{sub}</div>
      </div>
    </div>
  );
}

export function Bars({
  data,
  format = (n: number) => String(n),
}: {
  data: { label: string; value: number }[];
  format?: (n: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-2.5">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3">
          <div className="w-28 shrink-0 text-[12px] text-mut truncate text-right">{d.label}</div>
          <div className="flex-1 h-5 bg-tx/5 rounded-sm overflow-hidden">
            <div
              className="h-full bg-moss/80 rounded-sm transition-all duration-700"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
          <div className="w-14 shrink-0 font-mono text-[11px] text-ink tabular-nums">{format(d.value)}</div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Formularios ---------------- */

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-mut mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-[11.5px] text-mut mt-1">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "w-full bg-paper border border-line rounded-md px-3 py-2 text-sm text-ink placeholder:text-mut/60 outline-none focus:border-moss focus:ring-2 focus:ring-moss/15 transition-shadow";

export function SectionHead({
  eyebrow,
  title,
  desc,
  dark = false,
  center = false,
}: {
  eyebrow: string;
  title: ReactNode;
  desc?: string;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <div className={`flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] ${center ? "justify-center" : ""} ${dark ? "text-mint" : "text-moss"}`}>
        <span className={`w-2 h-2 ${dark ? "bg-mint" : "bg-moss"}`} style={{ clipPath: "polygon(50% 0,100% 50%,50% 100%,0 50%)" }} />
        {eyebrow}
      </div>
      <h2 className={`font-display font-bold tracking-tight text-[clamp(1.9rem,4vw,2.9rem)] leading-[1.05] mt-4 ${dark ? "text-foam" : "text-ink"}`}>
        {title}
      </h2>
      {desc && <p className={`mt-4 text-[15.5px] leading-relaxed ${dark ? "text-foam/65" : "text-mut"}`}>{desc}</p>}
    </div>
  );
}

/* ---------------- Avatar ---------------- */

const AV_COLORS = ["#1e6b4e", "#a86f1a", "#0e7490", "#9d4e63", "#5b5bd6", "#c05237"];
export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const color = AV_COLORS[(name.charCodeAt(0) + name.length) % AV_COLORS.length];
  return (
    <span
      className="inline-flex items-center justify-center rounded-full font-semibold text-card shrink-0"
      style={{ width: size, height: size, background: color, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  );
}
