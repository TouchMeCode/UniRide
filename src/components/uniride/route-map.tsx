"use client";

// แผนที่จำลองสำหรับต้นแบบ (ไม่ใช่แผนที่จริง) มีโหมดเอียง 3D แบบมุมมองนำทาง
//
// ทำ 3D ด้วย CSS transform (rotateX/rotateZ + preserve-3d) ไม่ใช้ three.js เพราะ:
//   - ฉากมีแค่ระนาบแผนที่กับกล่องตึกไม่กี่หลัง ไม่ต้องใช้เครื่องมือ 3D เต็มรูปแบบ (~600KB)
//   - transform ทำงานบนการ์ดจอ (GPU) ไม่ทำให้หน้าเว็บกระตุก
// วันทำของจริงค่อยเปลี่ยนเป็น Google Maps / Longdo Map ซึ่งมีโหมดเอียงและตึก 3D อยู่แล้ว

import { MapPin, School } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import type { LegMode, Mode } from "@/lib/trip";
import { shortLabel, useTrip } from "./trip-context";

// พิกัดทั้งหมดอยู่ในกรอบ 360 × 220 (หน่วยเดียวกับ viewBox ของ SVG)
const W = 360;
const H = 220;
const HOME = { x: 62, y: 176 };
const UNI = { x: 300, y: 45 };

type Segment = { mode: LegMode; d: string };

// เส้นบนแผนที่จำลองเลือกตามประเภทการเดินทาง (แผนที่เป็นภาพประกอบ ไม่ใช่พิกัดจริง)
const PATHS: Record<Mode, Segment[]> = {
  rail: [
    { mode: "walk", d: "M62 176 L92 160" },
    { mode: "rail", d: "M92 160 L272 62" },
    { mode: "walk", d: "M272 62 L300 45" },
  ],
  bus: [
    { mode: "walk", d: "M62 176 L84 176" },
    { mode: "bus", d: "M84 176 L132 176 L204 112 L284 52" },
    { mode: "walk", d: "M284 52 L300 45" },
  ],
  car: [
    { mode: "car", d: "M62 176 L132 176 L204 112 L280 56" },
    { mode: "walk", d: "M280 56 L300 45" },
  ],
  motorbike: [
    { mode: "motorbike", d: "M62 176 L46 132 L172 56 L284 44" },
    { mode: "walk", d: "M284 44 L300 45" },
  ],
  bike: [
    { mode: "bike", d: "M62 176 L46 132 L172 56 L284 44" },
    { mode: "walk", d: "M284 44 L300 45" },
  ],
};

const RAIL_STOPS: [number, number][] = [
  [92, 160],
  [128, 140],
  [164, 121],
  [200, 101],
  [236, 82],
  [272, 62],
];

// ตึก: x, y, กว้าง (w), ลึก (d) อยู่บนระนาบ / h = ความสูง (px) / campus = อาคารของมหาวิทยาลัย
// วางไม่ให้ทับเส้นทางหรือถนน
const BUILDINGS = [
  { x: 20, y: 40, w: 40, d: 40, h: 26 },
  { x: 110, y: 18, w: 36, d: 24, h: 18 },
  { x: 148, y: 188, w: 32, d: 24, h: 16 },
  { x: 276, y: 150, w: 40, d: 30, h: 30 },
  { x: 200, y: 140, w: 30, d: 26, h: 38 },
  // ตึกมหาวิทยาลัยวางทางขวา/ล่างของหมุดปลายทาง ไม่วางด้านหลัง (ป้ายที่ตั้งหันหาผู้ดูจะทะลุหลังคาตึกด้านหลัง)
  { x: 340, y: 62, w: 20, d: 30, h: 40, campus: true },
  { x: 342, y: 14, w: 18, d: 22, h: 24, campus: true },
  { x: 312, y: 104, w: 30, d: 20, h: 20, campus: true },
];

// มุมกล้อง: หมุนระนาบทวนเข็ม 15° (ให้เส้นทางที่วิ่งเฉียงขึ้นขวาตั้งชันขึ้น ไม่ล้นขอบซ้าย-ขวา)
// แล้วเอียงออกจากผู้ดู 55°
const TILT = "rotateX(55deg) rotateZ(-15deg)";
// ตัวกลับด้านของ TILT → ใช้กับหมุดให้ "ตั้งตรงหันหน้าหาผู้ดู" แม้ระนาบจะเอียง
const BILLBOARD = "rotateZ(15deg) rotateX(-55deg)";

const pctX = (x: number) => `${(x / W) * 100}%`;
const pctY = (y: number) => `${(y / H) * 100}%`;

export function RouteMap({ mode, tilted = false, className }: { mode: Mode; tilted?: boolean; className?: string }) {
  const { tr } = useLang();
  const { origin, destination, usingCurrentLocation } = useTrip();
  const segments = PATHS[mode];
  const fromLabel = usingCurrentLocation ? tr({ th: "คุณอยู่ที่นี่", en: "You" }) : shortLabel(tr(origin.name));
  const toLabel = shortLabel(tr(destination.name));

  return (
    <div
      className={cn("relative overflow-hidden bg-map", className)}
      style={{ perspective: "900px" }}
      role="img"
      aria-label={`${tr({ th: "แผนที่เส้นทาง (ภาพจำลอง)", en: "Route map (illustration)" })}: ${tr(origin.name)} → ${tr(destination.name)}`}
    >
      <div
        className="absolute inset-0 transition-transform duration-700 ease-out"
        style={{ transform: tilted ? TILT : "none", transformStyle: "preserve-3d" }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
          <path d="M0 64 C70 80 110 30 190 18 S300 6 360 0" fill="none" stroke="var(--brand)" strokeOpacity="0.12" strokeWidth="9" />

          <g stroke="var(--map-road)" strokeLinecap="round" fill="none">
            <path d="M30 202 L340 24" strokeWidth="11" />
            <path d="M0 176 L360 176" strokeWidth="7" />
            <path d="M0 112 L360 112" strokeWidth="5" />
            <path d="M132 176 L204 112 L300 40" strokeWidth="5" />
            <path d="M46 132 L172 56" strokeWidth="5" />
            <path d="M172 0 L172 220" strokeWidth="4" />
            <path d="M262 0 L262 220" strokeWidth="4" />
          </g>

          {/* เส้นทาง: สีเดียว (สีแบรนด์) แยกช่วงด้วยรูปแบบเส้น — รถ = เส้นทึบ, เดิน = จุดไข่ปลา */}
          {segments.map((seg, i) => (
            <path key={`c${i}`} d={seg.d} fill="none" stroke="var(--card)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {segments.map((seg, i) => (
            <path
              key={`l${i}`}
              d={seg.d}
              fill="none"
              stroke={seg.mode === "walk" ? "var(--muted-foreground)" : "var(--brand)"}
              strokeWidth={seg.mode === "walk" ? 3 : 5}
              strokeDasharray={seg.mode === "walk" ? "1 6" : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {mode === "rail" &&
            RAIL_STOPS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="var(--card)" stroke="var(--brand)" strokeWidth="2" />)}

          <circle cx={HOME.x} cy={HOME.y} r="5" fill="var(--foreground)" />
          <circle cx={UNI.x} cy={UNI.y} r="5" fill="var(--brand)" />
        </svg>

        {/* ตึก: แสดงเฉพาะโหมด 3D (โหมด 2D มองจากบนลงล่าง เห็นแค่หลังคาซึ่งรกเปล่า ๆ) */}
        {tilted &&
          BUILDINGS.map((b) => (
            <div
              key={`${b.x}-${b.y}`}
              className="absolute"
              style={{ left: pctX(b.x), top: pctY(b.y), width: pctX(b.w), height: pctY(b.d), transformStyle: "preserve-3d" }}
            >
              {/* หลังคา: ยกขึ้นตามความสูงตึก */}
              <div className={cn("absolute inset-0 border", b.campus ? "border-brand/40 bg-accent" : "bg-card")} style={{ transform: `translateZ(${b.h}px)` }} />
              {/* ผนังด้านใต้: พับตั้งขึ้นจากขอบล่าง */}
              <div className="absolute inset-x-0 top-full bg-border" style={{ height: b.h, transformOrigin: "top", transform: "rotateX(90deg)" }} />
              {/* ผนังด้านตะวันตก (ด้านที่หันหาผู้ดูเมื่อหมุนทวนเข็ม): พับตั้งขึ้นจากขอบซ้าย เข้มกว่า = เงา */}
              <div className="absolute inset-y-0 right-full bg-input" style={{ width: b.h, transformOrigin: "right", transform: "rotateY(90deg)" }} />
            </div>
          ))}

        <Pin x={HOME.x} y={HOME.y} tilted={tilted} label={fromLabel} />
        <Pin x={UNI.x} y={UNI.y} tilted={tilted} label={toLabel} campus />
      </div>
    </div>
  );
}

// หมุด: ในโหมด 3D ตั้งตรงหันหน้าหาผู้ดูเสมอ (billboard) เหมือนป้ายในแอปนำทาง
function Pin({ x, y, label, tilted, campus = false }: { x: number; y: number; label: string; tilted: boolean; campus?: boolean }) {
  const Icon = campus ? School : MapPin;
  return (
    <div
      className="absolute flex flex-col items-center"
      style={{
        left: pctX(x),
        bottom: `${100 - (y / H) * 100}%`,
        transformOrigin: "bottom center",
        transform: tilted ? `translateX(-50%) ${BILLBOARD}` : "translateX(-50%)",
      }}
    >
      <span
        className={cn(
          "flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold whitespace-nowrap shadow-sm",
          campus ? "bg-brand text-background" : "bg-primary text-primary-foreground",
        )}
      >
        <Icon className="size-3" aria-hidden="true" />
        {label}
      </span>
      <span className={cn("h-2.5 w-0.5", campus ? "bg-brand" : "bg-primary")} />
    </div>
  );
}
