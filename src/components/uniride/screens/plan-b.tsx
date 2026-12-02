"use client";

import { useMemo, useState } from "react";
import { CarTaxiFront, CircleCheck, CircleAlert, CircleX } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { BAHT, FREE, useLang, type Text } from "@/lib/i18n";
import { TRIP, planB, toClock, type PlanBStatus, type Route } from "@/lib/trip";
import { ModeIcon, ScreenHeader } from "../parts";

const STATUS: Record<PlanBStatus, { icon: typeof CircleCheck; label: Text; className: string }> = {
  "on-time": { icon: CircleCheck, label: { th: "ยังทัน", en: "Makes it" }, className: "bg-ok-soft text-ok" },
  maybe: { icon: CircleAlert, label: { th: "อาจสาย", en: "Might be late" }, className: "bg-warn-soft text-warn" },
  late: { icon: CircleX, label: { th: "สาย", en: "Late" }, className: "bg-urgent-soft text-urgent" },
};

// ไอเดียใหม่: แผนสำรองเมื่อออกช้า — เลือกเวลาที่ออกได้จริง แล้วดูว่าทางไหนยังทัน
export function PlanBScreen({
  routes,
  classStart,
  suggestedLeave,
  rideHail,
  onRide,
  onOpenRoute,
  onBack,
}: {
  routes: Route[];
  classStart: string;
  suggestedLeave: number;
  rideHail: Route;
  onRide: () => void;
  onOpenRoute: (id: string) => void;
  onBack: () => void;
}) {
  const { tr } = useLang();
  // เริ่มที่ "ช้ากว่าที่แนะนำ 10 นาที" เพื่อให้เห็นตัวอย่างสถานการณ์ออกช้าทันที
  const [departAt, setDepartAt] = useState(suggestedLeave + 10);
  const options = useMemo(() => planB(departAt, classStart, [...routes, rideHail]), [departAt, classStart, routes, rideHail]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "ออกช้ากว่าที่วางแผน", en: "Running late" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-2 pb-6">
        <div className="flex flex-col gap-3 rounded-2xl bg-hero p-5 text-hero-foreground">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-white/70">{tr({ th: "จะออกได้ตอน", en: "I can leave at" })}</span>
            <span className="tabular text-3xl font-bold">{toClock(departAt)}</span>
          </div>
          <Slider
            min={TRIP.nowMinutes}
            max={TRIP.nowMinutes + 60}
            step={1}
            value={[departAt]}
            onValueChange={([v]) => setDepartAt(v)}
            aria-label={tr({ th: "เวลาที่จะออกได้", en: "Departure time" })}
            className="py-2 [&_[data-slot=slider-range]]:bg-white [&_[data-slot=slider-track]]:bg-white/20"
          />
          <p className="tabular text-xs text-white/70">
            {tr({ th: `ที่แนะนำ ${toClock(suggestedLeave)} · เข้าเรียน ${classStart}`, en: `Suggested ${toClock(suggestedLeave)} · class at ${classStart}` })}
          </p>
        </div>

        <ul className="flex flex-col gap-2">
          {options.map(({ route, earliest, latest, status }) => {
            const s = STATUS[status];
            const Icon = s.icon;
            const isRide = route.id === rideHail.id;
            return (
              <li key={route.id}>
                <button
                  type="button"
                  onClick={() => (isRide ? onRide() : onOpenRoute(route.id))}
                  className="flex w-full items-center gap-3 rounded-xl border bg-card p-3.5 text-left transition-colors hover:bg-muted/60"
                >
                  {isRide ? (
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground" aria-hidden="true">
                      <CarTaxiFront className="size-5" strokeWidth={1.75} />
                    </span>
                  ) : (
                    <ModeIcon mode={route.modes[0]} />
                  )}
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[15px] font-semibold">{tr(route.title)}</span>
                    <span className="tabular text-[13px] text-muted-foreground">
                      {tr({ th: "ถึง", en: "Arrive" })} {toClock(earliest)}–{toClock(latest)} ·{" "}
                      {route.costBaht === 0 ? tr(FREE) : `${route.costBaht} ${tr(BAHT)}`}
                    </span>
                  </span>
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap", s.className)}>
                    <Icon className="size-3.5" aria-hidden="true" />
                    {tr(s.label)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted-foreground">
          {tr({ th: `"ยังทัน" = แม้วันช้าก็ถึงก่อนเข้าเรียน · ราคาเรียกรถเป็นค่าประมาณ`, en: `"Makes it" = on time even on a slow day · ride prices are estimates` })}
        </p>
      </div>
    </div>
  );
}
