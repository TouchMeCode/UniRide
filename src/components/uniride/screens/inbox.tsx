"use client";

import { BellRing, CarFront, CloudRain, GraduationCap, Megaphone, ThumbsUp, TrainFront, TriangleAlert, Users, WifiOff, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { DISRUPTION, REPORT_LABEL, type Report, type ReportType } from "@/lib/sample-data";
import { EXAM_EXTRA_BUFFER } from "@/lib/trip";
import type { Simulation } from "../flow";
import { Banner, IconBadge, ScreenHeader } from "../parts";

export const REPORT_ICON: Record<ReportType, LucideIcon> = {
  accident: CarFront,
  flood: CloudRain,
  crowded: Users,
  breakdown: TrainFront,
};

export function InboxScreen({
  sim,
  reports,
  confirmed,
  reminderText,
  onConfirm,
  onReport,
  onOpenAlert,
  onBack,
}: {
  sim: Simulation;
  reports: Report[];
  confirmed: string[];
  reminderText: string | null;
  onConfirm: (id: string) => void;
  onReport: () => void;
  onOpenAlert: () => void;
  onBack: () => void;
}) {
  const { tr } = useLang();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "การแจ้งเตือน", en: "Notifications" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-6">
        {/* ด่วน: แยกหัวข้อสีแดงไว้บนสุด ผู้ใช้เห็นก่อนอย่างอื่น */}
        {sim.disruption && (
          <section className="flex flex-col gap-2" aria-labelledby="urgent-heading">
            <h2 id="urgent-heading" className="text-xs font-semibold tracking-wide text-urgent">
              {tr({ th: "ด่วน", en: "URGENT" })}
            </h2>
            <div className="flex gap-3 rounded-xl border border-urgent/30 bg-urgent-soft p-4 text-urgent">
              <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="font-semibold">{tr(DISRUPTION.title)}</p>
                <p className="text-[13px] opacity-85">{tr(DISRUPTION.detail)}</p>
                <p className="mt-1 text-[13px] font-medium">
                  {tr({ th: `แอปเลื่อนเวลาออกเร็วขึ้น ${DISRUPTION.extraMinutes} นาทีให้แล้ว`, en: `Your leave time moved ${DISRUPTION.extraMinutes} min earlier` })}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* สถานะวันนี้: ย้ายมาจากหน้าหลัก เรียงจากสำคัญมากไปน้อย */}
        {(sim.exam || sim.rain || sim.offline) && (
          <section className="flex flex-col gap-2" aria-labelledby="today-heading">
            <h2 id="today-heading" className="text-xs font-semibold tracking-wide text-muted-foreground">
              {tr({ th: "วันนี้", en: "TODAY" })}
            </h2>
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
                detail={tr({ th: "ปรับเวลาทุกเส้นทางแล้ว ไม่แนะนำมอเตอร์ไซค์และจักรยาน", en: "All routes adjusted. Motorbikes and bikes not advised." })}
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
          </section>
        )}

        {reminderText && (
          <button type="button" onClick={onOpenAlert} className="flex items-center gap-3 rounded-xl border bg-card p-3.5 text-left hover:bg-muted/60">
            <IconBadge icon={BellRing} />
            <span className="flex-1 text-sm">{reminderText}</span>
          </button>
        )}

        <section className="flex flex-col gap-3" aria-labelledby="reports-heading">
          <div className="flex items-baseline justify-between">
            <h2 id="reports-heading" className="text-base font-semibold">
              {tr({ th: "รายงานจากผู้ใช้บนเส้นทางของคุณ", en: "Reports on your route" })}
            </h2>
          </div>
          <ul className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
            {reports.map((r, i) => {
              const isConfirmed = confirmed.includes(r.id);
              return (
                <li key={r.id} className={cn("flex items-center gap-3 px-3.5 py-3", i > 0 && "border-t")}>
                  <IconBadge icon={REPORT_ICON[r.type]} tone={r.type === "flood" || r.type === "accident" ? "warn" : "brand"} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-semibold">{tr(REPORT_LABEL[r.type])}</span>
                    <span className="truncate text-[13px] text-muted-foreground">{tr(r.place)}</span>
                    <span className="tabular text-xs text-muted-foreground">
                      {r.minutesAgo === 0 ? tr({ th: "เมื่อสักครู่", en: "just now" }) : tr({ th: `${r.minutesAgo} นาทีที่แล้ว`, en: `${r.minutesAgo} min ago` })}
                    </span>
                  </span>
                  {/* ให้คนอื่นยืนยัน = กรองข่าวปลอม: รายงานที่มีคนยืนยันมากจะน่าเชื่อกว่า */}
                  <button
                    type="button"
                    onClick={() => onConfirm(r.id)}
                    aria-pressed={isConfirmed}
                    aria-label={tr({ th: `ยืนยันรายงาน (${r.confirms + (isConfirmed ? 1 : 0)} คน)`, en: `Confirm report (${r.confirms + (isConfirmed ? 1 : 0)})` })}
                    className={cn(
                      "tabular inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
                      isConfirmed ? "border-brand bg-accent text-accent-foreground" : "bg-card hover:bg-muted",
                    )}
                  >
                    <ThumbsUp className="size-3.5" aria-hidden="true" />
                    {r.confirms + (isConfirmed ? 1 : 0)}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="shrink-0 border-t bg-card px-4 pt-3 pb-safe">
        <Button onClick={onReport} className="h-12 w-full gap-2 rounded-xl text-base">
          <Megaphone className="size-5" aria-hidden="true" />
          {tr({ th: "รายงานสภาพจราจร", en: "Report a problem" })}
        </Button>
      </div>
    </div>
  );
}
