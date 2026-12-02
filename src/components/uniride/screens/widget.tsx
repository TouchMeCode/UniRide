"use client";

import { ChevronLeft, Lock } from "lucide-react";
import { MIN, useLang } from "@/lib/i18n";
import { TRIP, toClock, type Route } from "@/lib/trip";
import { LogoMark, MODE_ICON } from "../parts";

// ไอเดียใหม่: Widget หน้าจอล็อก — นับถอยหลังเวลาออกโดยไม่ต้องเปิดแอป
// หน้าจอนี้จำลอง "หน้าจอล็อกของโทรศัพท์" ทั้งจอ (ไม่ใช่หน้าในแอป)
export function WidgetScreen({ route, leave, onBack }: { route: Route; leave: number; onBack: () => void }) {
  const { tr } = useLang();
  const minutesLeft = Math.max(0, leave - TRIP.nowMinutes);
  // แถบความคืบหน้า: เต็มเมื่อถึงเวลาออก (นับจาก 60 นาทีก่อนออก)
  const progress = Math.min(100, Math.max(0, ((60 - minutesLeft) / 60) * 100));
  const Icon = MODE_ICON[route.modes[0]];

  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center bg-hero px-5 pt-6 pb-safe text-hero-foreground">
      <button
        type="button"
        onClick={onBack}
        className="absolute top-1 left-2 inline-flex size-11 items-center justify-center rounded-full text-white/70 hover:bg-white/10"
        aria-label={tr({ th: "ย้อนกลับ", en: "Back" })}
      >
        <ChevronLeft className="size-6" />
      </button>
      <Lock className="size-4 text-white/60" aria-hidden="true" />
      <p className="mt-3 text-sm text-white/75">{tr(TRIP.dayLabel)}</p>
      <p className="tabular text-[76px] leading-none font-semibold tracking-tight">{toClock(TRIP.nowMinutes)}</p>

      {/* Live Activity: การ์ดกว้างนับถอยหลัง */}
      <div className="mt-8 w-full rounded-3xl bg-white/10 p-4">
        <div className="flex items-center gap-2 text-xs text-white/70">
          <LogoMark className="size-5" />
          UniRide
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-sm text-white/75">{tr({ th: "ออกจากหอใน", en: "Leave in" })}</span>
            <span className="tabular text-4xl font-bold">
              {minutesLeft} <span className="text-lg font-medium">{tr(MIN)}</span>
            </span>
          </div>
          <div className="flex flex-col items-end text-right text-sm">
            <span className="tabular font-semibold">{toClock(leave)}</span>
            <span className="flex items-center gap-1 text-white/75">
              <Icon className="size-3.5" aria-hidden="true" />
              {tr(route.title)}
            </span>
          </div>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-signal" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* widget ขนาดเล็กแบบสี่เหลี่ยม 2 อัน */}
      <div className="mt-3 grid w-full grid-cols-2 gap-3">
        <div className="flex flex-col gap-1 rounded-3xl bg-white/10 p-4">
          <span className="text-xs text-white/70">{tr({ th: "คาบแรก", en: "First class" })}</span>
          <span className="tabular text-2xl font-bold">{TRIP.firstClass.start}</span>
          <span className="text-xs text-white/70">{tr({ th: TRIP.firstClass.code, en: TRIP.firstClass.code })}</span>
        </div>
        <div className="flex flex-col gap-1 rounded-3xl bg-white/10 p-4">
          <span className="text-xs text-white/70">{tr({ th: "โอกาสทันเรียน", en: "On-time odds" })}</span>
          <span className="tabular text-2xl font-bold">{route.reliability}%</span>
          <span className="tabular text-xs text-white/70">
            {route.minMinutes}–{route.maxMinutes} {tr(MIN)}
          </span>
        </div>
      </div>

      <p className="mt-auto text-xs text-white/50">{tr({ th: "ปัดขึ้นเพื่อเปิดแอป", en: "Swipe up to open" })}</p>
    </div>
  );
}
