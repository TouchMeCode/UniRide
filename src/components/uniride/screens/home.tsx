"use client";

import { useMemo } from "react";
import {
  Accessibility,
  Bell,
  BellRing,
  ArrowUpDown,
  ChevronRight,
  CloudRain,
  LocateFixed,
  MapPin,
  Sparkles,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { BAHT, FREE, KM, MIN, useLang, type Text } from "@/lib/i18n";
import {
  MODE_LABEL,
  TRIP,
  alertAt,
  leaveBy,
  rankRoutes,
  toClock,
  toMinutes,
  type Mode,
  type Route,
  type SortBy,
} from "@/lib/trip";
import type { AlertSettings, Simulation } from "../flow";
import { ArrivalBand, ConfidencePill, ModeIcon } from "../parts";
import { RouteMap } from "../route-map";
import { useTrip } from "../trip-context";

export type ModeFilter = "all" | Mode;

const FILTERS: { id: ModeFilter; label: Text }[] = [
  { id: "all", label: { th: "ทั้งหมด", en: "All" } },
  { id: "rail", label: MODE_LABEL.rail },
  { id: "bus", label: MODE_LABEL.bus },
  { id: "car", label: MODE_LABEL.car },
  { id: "motorbike", label: MODE_LABEL.motorbike },
  { id: "bike", label: MODE_LABEL.bike },
];

const SORTS: { id: SortBy; label: Text }[] = [
  { id: "reliability", label: { th: "ทันเรียน", en: "On time" } },
  { id: "time", label: { th: "เร็วสุด", en: "Fastest" } },
  { id: "cost", label: { th: "ถูกสุด", en: "Cheapest" } },
];

export function HomeScreen({
  routes,
  route,
  alert,
  buffer,
  sim,
  filter,
  sortBy,
  stepFreeOnly,
  onFilter,
  onSort,
  onToggleRain,
  onOpenRoute,
  onOpenAlert,
  onOpenInbox,
  onOpenPlanB,
  onOpenSearch,
  onSwap,
  onOpenAssistant,
}: {
  routes: Route[]; // เส้นทางที่ปรับตามสถานการณ์แล้ว (ฝน/เหตุขัดข้อง)
  route: Route; // เส้นทางหลักที่ผู้ใช้เลือกไว้
  alert: AlertSettings;
  buffer: number; // เวลาเผื่อรวม (รวมวันสอบแล้ว)
  sim: Simulation;
  filter: ModeFilter;
  sortBy: SortBy;
  stepFreeOnly: boolean;
  onFilter: (f: ModeFilter) => void;
  onSort: (s: SortBy) => void;
  onToggleRain: (on: boolean) => void;
  onOpenRoute: (id: string) => void;
  onOpenAlert: () => void;
  onOpenInbox: () => void;
  onOpenPlanB: () => void;
  onOpenSearch: (target: "from" | "to") => void;
  onSwap: () => void;
  onOpenAssistant: () => void;
}) {
  const { tr } = useLang();
  const { origin, destination, plan, usingCurrentLocation } = useTrip();
  const classStart = toMinutes(alert.classStart);
  const leave = leaveBy(alert.classStart, route, buffer);
  const minutesLeft = leave - TRIP.nowMinutes;
  const mustLeaveNow = minutesLeft <= 0;
  // จำนวนสถานการณ์ที่เปิดอยู่ (รายละเอียดอยู่ในศูนย์แจ้งเตือน ไม่รกหน้าหลัก)
  const noticeCount = [sim.disruption, sim.exam, sim.rain, sim.offline].filter(Boolean).length;

  // useMemo: เรียง/กรองใหม่เฉพาะตอนที่ข้อมูลที่เกี่ยวข้องเปลี่ยน ไม่ใช่ทุกครั้งที่หน้าจอวาดใหม่
  const list = useMemo(
    () =>
      rankRoutes(routes, sortBy).filter(
        (r) => (filter === "all" || r.modes.includes(filter)) && (!stepFreeOnly || r.stepFree),
      ),
    [routes, sortBy, filter, stepFreeOnly],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="flex items-center justify-between gap-2 px-4 pt-1">
        <p className="min-w-0 truncate text-sm text-muted-foreground">
          {tr(TRIP.dayLabel)} · {tr({ th: "คาบแรก", en: "First class" })}{" "}
          <span className="tabular font-medium text-foreground">{alert.classStart}</span> {tr({ th: TRIP.firstClass.code, en: TRIP.firstClass.code })}
        </p>
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onOpenAssistant}
            className="inline-flex size-11 items-center justify-center rounded-full text-brand hover:bg-muted"
            aria-label={tr({ th: "ผู้ช่วย AI", en: "AI assistant" })}
          >
            <Sparkles className="size-[21px]" />
          </button>
          <button
            type="button"
            onClick={onOpenInbox}
            className="relative inline-flex size-11 items-center justify-center rounded-full hover:bg-muted"
            aria-label={
              noticeCount > 0
                ? tr({ th: `การแจ้งเตือน ${noticeCount} รายการ`, en: `Notifications, ${noticeCount} new` })
                : tr({ th: "การแจ้งเตือน", en: "Notifications" })
            }
          >
            <Bell className="size-[22px]" />
            {/* ตัวเลขบนกระดิ่ง: แดงเมื่อมีเรื่องด่วน (เหตุขัดข้อง) นอกนั้นใช้สีแบรนด์ */}
            {noticeCount > 0 && (
              <span
                className={cn(
                  "tabular absolute top-1.5 right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] font-bold ring-2 ring-background",
                  sim.disruption ? "bg-urgent text-white" : "bg-brand text-background",
                )}
              >
                {noticeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-5 px-4 pt-2 pb-6">
        {/* จุดเริ่ม → ปลายทาง: แตะเพื่อค้นหา/เปลี่ยน, ปุ่มขวาสลับสองฝั่ง */}
        <div className="relative flex shrink-0 overflow-hidden rounded-2xl border bg-card">
          <div className="flex min-w-0 flex-1 flex-col">
            <button type="button" onClick={() => onOpenSearch("from")} className="flex h-12 items-center gap-3 px-3.5 text-left hover:bg-muted/60">
              {usingCurrentLocation ? (
                <LocateFixed className="size-4.5 shrink-0 text-brand" aria-hidden="true" />
              ) : (
                <span className="ml-1 size-2.5 shrink-0 rounded-full border-2 border-foreground" aria-hidden="true" />
              )}
              <span className="flex min-w-0 flex-col">
                <span className="text-[11px] text-muted-foreground">{tr({ th: "จุดเริ่ม", en: "From" })}</span>
                <span className="truncate text-sm font-medium">{tr(origin.name)}</span>
              </span>
            </button>
            <button type="button" onClick={() => onOpenSearch("to")} className="flex h-12 items-center gap-3 border-t px-3.5 text-left hover:bg-muted/60">
              <MapPin className="size-4.5 shrink-0 text-brand" aria-hidden="true" />
              <span className="flex min-w-0 flex-col">
                <span className="text-[11px] text-muted-foreground">{tr({ th: "ปลายทาง", en: "To" })}</span>
                <span className="truncate text-sm font-medium">{tr(destination.name)}</span>
              </span>
            </button>
          </div>
          <button
            type="button"
            onClick={onSwap}
            aria-label={tr({ th: "สลับจุดเริ่มกับปลายทาง", en: "Swap start and destination" })}
            className="inline-flex w-12 shrink-0 items-center justify-center border-l text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          >
            <ArrowUpDown className="size-4.5" />
          </button>
        </div>

        {/* ไกลเกินกว่าจะเป็นการเดินทางประจำวัน (เช่น ตำแหน่งปัจจุบันอยู่ต่างจังหวัด) */}
        {plan.tooFar && (
          <div className="flex flex-col gap-3 rounded-2xl border border-warn/40 bg-warn-soft p-4 text-warn">
            <p className="font-semibold">{tr({ th: `ไกลเกินไปสำหรับการเดินทางประจำวัน (${plan.roadKm} กม.)`, en: `Too far for a daily commute (${plan.roadKm} km)` })}</p>
            <p className="text-sm">{tr({ th: "เลือกจุดเริ่มหรือปลายทางที่อยู่เมืองเดียวกัน", en: "Pick a start and destination in the same city" })}</p>
            <button type="button" onClick={() => onOpenSearch("from")} className="h-11 self-start rounded-xl bg-card px-4 text-sm font-semibold text-foreground">
              {tr({ th: "เลือกจุดเริ่มใหม่", en: "Choose another start" })}
            </button>
          </div>
        )}

        {/* การ์ดหลัก: ตอบคำถามเดียว "ต้องออกกี่โมง" — องค์ประกอบเดียวในหน้าที่ใช้พื้นสีเข้ม */}
        {!plan.tooFar && (
        <section className="rounded-2xl bg-hero p-5 text-hero-foreground" aria-labelledby="leave-heading">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p id="leave-heading" className="text-sm text-white/70">
                {usingCurrentLocation
                  ? tr({ th: "ควรออกจากตรงนี้ภายใน", en: "Leave here by" })
                  : origin.kind === "dorm"
                    ? tr({ th: "ควรออกจากหอภายใน", en: "Leave the dorm by" })
                    : tr({ th: "ควรออกภายใน", en: "Leave by" })}
              </p>
              <p className="tabular mt-1 text-[46px] leading-none font-bold tracking-tight">{toClock(leave)}</p>
            </div>
            <span
              className={cn(
                "tabular mt-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
                mustLeaveNow ? "bg-urgent text-white" : "bg-white/12 text-white",
              )}
            >
              {mustLeaveNow ? tr({ th: "ออกตอนนี้", en: "Leave now" }) : tr({ th: `อีก ${minutesLeft} นาที`, en: `in ${minutesLeft} min` })}
            </span>
          </div>

          <p className="mt-3 text-sm text-white/80">
            {tr(route.title)} ·{" "}
            <span className="tabular">
              {route.minMinutes}–{route.maxMinutes} {tr(MIN)}
            </span>{" "}
            · {tr({ th: "โอกาสทันเรียน", en: "on-time odds" })} <span className="tabular font-semibold text-white">{route.reliability}%</span>
          </p>

          <div className="mt-5">
            <ArrivalBand leave={leave} route={route} classStart={classStart} onHero />
          </div>

          <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
            <button
              type="button"
              onClick={() => onOpenRoute(route.id)}
              className="inline-flex h-11 items-center justify-center gap-1 rounded-xl bg-white text-[15px] font-semibold text-[#15161c] transition-colors hover:bg-white/90"
            >
              {tr({ th: "ดูเส้นทาง", en: "View route" })}
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenPlanB}
              className="inline-flex h-11 items-center rounded-xl px-3.5 text-sm font-medium text-white/85 ring-1 ring-white/25 transition-colors hover:bg-white/10"
            >
              {tr({ th: "ออกช้า?", en: "Late?" })}
            </button>
          </div>
        </section>
        )}

        <div className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
          <button type="button" onClick={onOpenAlert} className="flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60">
            <BellRing className={cn("size-5", alert.enabled ? "text-brand" : "text-muted-foreground")} aria-hidden="true" />
            <span className="flex-1 text-sm">
              {alert.enabled ? (
                <>
                  {tr({ th: "จะเตือนเวลา", en: "Reminder at" })}{" "}
                  <span className="tabular font-semibold">{toClock(alertAt(leave, alert.remindBefore))}</span>
                </>
              ) : (
                <span className="font-medium">{tr({ th: "ตั้งแจ้งเตือนก่อนออกเดินทาง", en: "Set a leave reminder" })}</span>
              )}
            </span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
          </button>
          <label htmlFor="rain-mode" className="flex cursor-pointer items-center gap-3 border-t px-4 py-3">
            <CloudRain className={cn("size-5", sim.rain ? "text-warn" : "text-muted-foreground")} aria-hidden="true" />
            <span className="flex-1 text-sm">{tr({ th: "โหมดวันฝนตก / น้ำท่วม", en: "Rain / flood mode" })}</span>
            <Switch id="rain-mode" checked={sim.rain} onCheckedChange={onToggleRain} />
          </label>
        </div>

        <section className="flex flex-col gap-3" aria-labelledby="routes-heading">
          <div className="flex items-center justify-between gap-2">
            <h2 id="routes-heading" className="text-base font-semibold">
              {tr({ th: "เทียบเส้นทางวันนี้", en: "Today's routes" })}
            </h2>
            <div className="flex rounded-lg bg-muted p-0.5" role="group" aria-label={tr({ th: "เรียงตาม", en: "Sort by" })}>
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSort(s.id)}
                  aria-pressed={sortBy === s.id}
                  className={cn(
                    "h-8 rounded-md px-2.5 text-xs transition-colors",
                    sortBy === s.id ? "bg-card font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tr(s.label)}
                </button>
              ))}
            </div>
          </div>

          {/* แถบชิปเลื่อนแนวนอน: ซ่อน scrollbar แต่ปัดได้ + ขอบขวาจางบอกว่ายังมีต่อ */}
          <div className="no-scrollbar fade-right -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label={tr({ th: "กรองตามประเภท", en: "Filter by mode" })}>
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onFilter(f.id)}
                aria-pressed={filter === f.id}
                className={cn(
                  "h-9 shrink-0 rounded-full border px-3.5 text-sm transition-colors",
                  filter === f.id ? "border-primary bg-primary font-medium text-primary-foreground" : "bg-card hover:bg-muted",
                )}
              >
                {tr(f.label)}
              </button>
            ))}
            <span className="w-6 shrink-0" aria-hidden="true" />
          </div>

          <ul className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
            {list.map((r, i) => (
              <li key={r.id} className={cn(i > 0 && "border-t")}>
                <button type="button" onClick={() => onOpenRoute(r.id)} className="flex w-full items-center gap-3 px-3.5 py-3.5 text-left transition-colors hover:bg-muted/60">
                  <ModeIcon mode={r.modes[0]} />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[15px] font-semibold">{tr(r.title)}</span>
                      {r.id === route.id && (
                        <span className="rounded bg-accent px-1.5 py-px text-[11px] font-medium text-accent-foreground">{tr({ th: "ใช้อยู่", en: "Current" })}</span>
                      )}
                    </span>
                    <span className="tabular flex items-center gap-1.5 text-[13px] text-muted-foreground">
                      {r.distanceKm} {tr(KM)} · {r.costBaht === 0 ? tr(FREE) : `${r.costBaht} ${tr(BAHT)}`}
                      {stepFreeOnly && <Accessibility className="size-3.5 text-brand" aria-label={tr({ th: "ไม่มีขั้นบันได", en: "Step-free" })} />}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className="tabular text-[15px] font-semibold whitespace-nowrap">
                      {r.minMinutes}–{r.maxMinutes} <span className="text-xs font-normal text-muted-foreground">{tr(MIN)}</span>
                    </span>
                    <ConfidencePill reliability={r.reliability} />
                  </span>
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="p-4 text-sm text-muted-foreground">{tr({ th: "ไม่มีเส้นทางที่ตรงเงื่อนไข", en: "No routes match these filters" })}</li>}
          </ul>
        </section>

        <button type="button" onClick={() => onOpenRoute(route.id)} className="shrink-0 overflow-hidden rounded-xl border bg-card text-left transition-colors hover:bg-muted/60">
          <RouteMap mode={route.modes[0]} className="aspect-[360/150] w-full" />
          <span className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="font-medium">{tr({ th: "แผนที่เส้นทาง", en: "Route map" })}</span>
            <span className="flex items-center gap-1 text-muted-foreground">
              {tr({ th: "ดูแบบ 3D", en: "View in 3D" })} <ChevronRight className="size-4" aria-hidden="true" />
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
