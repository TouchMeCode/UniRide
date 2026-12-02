"use client";

import { useMemo } from "react";
import {
  Accessibility,
  Bell,
  BellRing,
  ChevronDown,
  ChevronRight,
  CloudRain,
  GraduationCap,
  MapPin,
  Sparkles,
  TriangleAlert,
  WifiOff,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { BAHT, FREE, KM, MIN, useLang, type Text } from "@/lib/i18n";
import { DISRUPTION } from "@/lib/sample-data";
import {
  EXAM_EXTRA_BUFFER,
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

export type ModeFilter = "all" | Mode;

const FILTERS: { id: ModeFilter; label: Text }[] = [
  { id: "all", label: { th: "ทั้งหมด", en: "All" } },
  { id: "rail", label: MODE_LABEL.rail },
  { id: "bus", label: MODE_LABEL.bus },
  { id: "car", label: MODE_LABEL.car },
  { id: "bike", label: MODE_LABEL.bike },
];

const SORTS: { id: SortBy; label: Text }[] = [
  { id: "reliability", label: { th: "ทันเรียน", en: "On time" } },
  { id: "time", label: { th: "เร็วสุด", en: "Fastest" } },
  { id: "cost", label: { th: "ถูกสุด", en: "Cheapest" } },
];

// แถบแจ้งสถานการณ์: tone กำหนดสีตามความด่วน (แดงเฉพาะเรื่องด่วน)
function Banner({
  tone,
  icon: Icon,
  title,
  detail,
  onClick,
}: {
  tone: "urgent" | "warn" | "brand" | "neutral";
  icon: typeof Bell;
  title: string;
  detail?: string;
  onClick?: () => void;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl px-3.5 py-3 text-left",
        tone === "urgent" && "bg-urgent-soft text-urgent",
        tone === "warn" && "bg-warn-soft text-warn",
        tone === "brand" && "bg-accent text-accent-foreground",
        tone === "neutral" && "bg-muted text-foreground",
      )}
    >
      <Icon className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold">{title}</span>
        {detail && <span className="text-[13px] opacity-85">{detail}</span>}
      </span>
      {onClick && <ChevronRight className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
    </Tag>
  );
}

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
  onOpenCity,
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
  onOpenCity: () => void;
  onOpenAssistant: () => void;
}) {
  const { tr } = useLang();
  const classStart = toMinutes(alert.classStart);
  const leave = leaveBy(alert.classStart, route, buffer);
  const minutesLeft = leave - TRIP.nowMinutes;
  const mustLeaveNow = minutesLeft <= 0;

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
      <div className="flex items-center justify-between px-4 pt-1">
        <button type="button" onClick={onOpenCity} className="-ml-1 inline-flex h-11 items-center gap-1.5 rounded-lg px-1 text-left hover:bg-muted">
          <MapPin className="size-5 text-brand" aria-hidden="true" />
          <span className="text-[15px] font-semibold">{tr(TRIP.toShort)}</span>
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
        </button>
        <div className="flex items-center">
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
          aria-label={tr({ th: "การแจ้งเตือน", en: "Notifications" })}
        >
          <Bell className="size-[22px]" />
          {sim.disruption && <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full bg-urgent ring-2 ring-background" />}
        </button>
        </div>
      </div>

      <div className="flex flex-col gap-5 px-4 pt-2 pb-6">
        <p className="text-sm text-muted-foreground">
          {tr(TRIP.dayLabel)} · {tr({ th: "คาบแรก", en: "First class" })}{" "}
          <span className="tabular font-medium text-foreground">{alert.classStart}</span> {TRIP.firstClass.code}
        </p>

        {/* แถบสถานการณ์ เรียงจากด่วนมากไปน้อย */}
        {(sim.offline || sim.disruption || sim.exam || sim.rain) && (
          <div className="flex flex-col gap-2">
            {sim.disruption && (
              <Banner
                tone="urgent"
                icon={TriangleAlert}
                title={tr(DISRUPTION.title)}
                detail={tr({ th: `เวลาออกเลื่อนเร็วขึ้น ${DISRUPTION.extraMinutes} นาทีแล้ว`, en: `Leave time moved ${DISRUPTION.extraMinutes} min earlier` })}
                onClick={onOpenInbox}
              />
            )}
            {sim.exam && (
              <Banner
                tone="brand"
                icon={GraduationCap}
                title={tr({ th: "วันนี้มีสอบ", en: "Exam today" })}
                detail={tr({ th: `เผื่อเวลาเพิ่ม ${EXAM_EXTRA_BUFFER} นาทีอัตโนมัติ`, en: `${EXAM_EXTRA_BUFFER} extra minutes added automatically` })}
              />
            )}
            {sim.rain && (
              <Banner
                tone="warn"
                icon={CloudRain}
                title={tr({ th: "โหมดวันฝนตก", en: "Rain mode" })}
                detail={tr({ th: "ปรับเวลาทุกเส้นทางแล้ว ไม่แนะนำจักรยาน", en: "All routes adjusted. Cycling not advised." })}
              />
            )}
            {sim.offline && (
              <Banner
                tone="neutral"
                icon={WifiOff}
                title={tr({ th: "ออฟไลน์", en: "Offline" })}
                detail={tr({ th: "แสดงข้อมูลล่าสุดเมื่อ 07:40", en: "Showing data from 07:40" })}
              />
            )}
          </div>
        )}

        {/* การ์ดหลัก: ตอบคำถามเดียว "ต้องออกกี่โมง" — องค์ประกอบเดียวในหน้าที่ใช้พื้นสีเข้ม */}
        <section className="rounded-2xl bg-hero p-5 text-hero-foreground" aria-labelledby="leave-heading">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p id="leave-heading" className="text-sm text-white/70">
                {tr({ th: "ควรออกจากหอภายใน", en: "Leave the dorm by" })}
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

        <div className="flex flex-col overflow-hidden rounded-xl border bg-card">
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

          <ul className="flex flex-col overflow-hidden rounded-xl border bg-card">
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

        <button type="button" onClick={() => onOpenRoute(route.id)} className="overflow-hidden rounded-xl border bg-card text-left transition-colors hover:bg-muted/60">
          <RouteMap routeId={route.id} className="aspect-[360/150] w-full" />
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
