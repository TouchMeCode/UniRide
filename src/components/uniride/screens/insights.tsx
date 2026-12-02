"use client";

import { Footprints } from "lucide-react";
import { cn } from "@/lib/utils";
import { BAHT, useLang } from "@/lib/i18n";
import { WEEK_SUMMARY } from "@/lib/sample-data";
import { monthlyCost, type Route } from "@/lib/trip";
import { ScreenHeader } from "../parts";

const DAYS = [
  { th: "จ.", en: "M" },
  { th: "อ.", en: "T" },
  { th: "พ.", en: "W" },
  { th: "พฤ.", en: "T" },
  { th: "ศ.", en: "F" },
];

// ไอเดียใหม่: สรุปรายสัปดาห์ + ค่าเดินทางต่อเดือน + จังหวะการเดินของผู้ใช้
export function InsightsScreen({ routes, currentId, onBack }: { routes: Route[]; currentId: string; onBack: () => void }) {
  const { tr } = useLang();
  const onTimeCount = WEEK_SUMMARY.onTime.filter(Boolean).length;
  const costs = routes.map((r) => ({ route: r, cost: monthlyCost(r, WEEK_SUMMARY.schoolDays) }));
  const maxCost = Math.max(...costs.map((c) => c.cost), 1);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "สรุปรายสัปดาห์", en: "Weekly summary" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-2 pb-6">
        <section className="flex flex-col gap-4 rounded-2xl border bg-card p-4" aria-labelledby="ontime-heading">
          <div className="flex items-end justify-between">
            <h2 id="ontime-heading" className="text-sm text-muted-foreground">
              {tr({ th: "ถึงก่อนเข้าเรียน", en: "Arrived on time" })}
            </h2>
            <span className="tabular text-3xl font-bold">
              {onTimeCount}
              <span className="text-lg font-medium text-muted-foreground">/{WEEK_SUMMARY.onTime.length}</span>
            </span>
          </div>
          <ol className="grid grid-cols-5 gap-2">
            {WEEK_SUMMARY.onTime.map((ok, i) => (
              <li key={i} className="flex flex-col items-center gap-1.5">
                {/* ทันเรียน = แท่งทึบ, สาย = แท่งโปร่งขอบแดง → แยกได้แม้ไม่ดูสี */}
                <span className={cn("h-10 w-full rounded-lg", ok ? "bg-brand" : "border-2 border-urgent bg-urgent-soft")} />
                <span className="text-xs text-muted-foreground">{tr(DAYS[i])}</span>
              </li>
            ))}
          </ol>
          <p className="tabular text-[13px] text-muted-foreground">
            {tr({
              th: `เผื่อเวลาเฉลี่ย ${WEEK_SUMMARY.avgSpareMinutes} นาที · วันที่สายช้าไป ${WEEK_SUMMARY.lateBy} นาที (วันพุธ ฝนตก)`,
              en: `Avg spare time ${WEEK_SUMMARY.avgSpareMinutes} min · late by ${WEEK_SUMMARY.lateBy} min on Wednesday (rain)`,
            })}
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4" aria-labelledby="cost-heading">
          <h2 id="cost-heading" className="text-sm font-semibold">
            {tr({ th: `ค่าเดินทางต่อเดือน (ไป-กลับ ${WEEK_SUMMARY.schoolDays} วัน)`, en: `Monthly cost (round trip, ${WEEK_SUMMARY.schoolDays} days)` })}
          </h2>
          <ul className="flex flex-col gap-2.5">
            {costs.map(({ route, cost }) => (
              <li key={route.id} className="flex flex-col gap-1">
                <span className="flex justify-between text-[13px]">
                  <span className={cn(route.id === currentId && "font-semibold")}>
                    {tr(route.title)}
                    {route.id === currentId && <span className="ml-1.5 text-xs font-normal text-muted-foreground">({tr({ th: "ใช้อยู่", en: "current" })})</span>}
                  </span>
                  <span className="tabular">
                    {cost.toLocaleString()} {tr(BAHT)}
                  </span>
                </span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span className={cn("block h-full rounded-full", route.id === currentId ? "bg-brand" : "bg-input")} style={{ width: `${(cost / maxCost) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex items-start gap-3 rounded-2xl bg-accent p-4 text-accent-foreground" aria-label={tr({ th: "จังหวะของคุณ", en: "Your pace" })}>
          <Footprints className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <span className="flex flex-col gap-1">
            <span className="font-semibold">{tr({ th: "แอปเรียนรู้จังหวะของคุณแล้ว", en: "We've learned your pace" })}</span>
            <span className="text-[13px]">
              {tr({
                th: `คุณเดินเร็วกว่าค่าเฉลี่ย ${Math.abs(WEEK_SUMMARY.paceFactor)}% แอปจึงลดเวลาช่วงเดินในการคำนวณให้ ช่วงเวลาที่ทำนายจะแคบลงและแม่นขึ้น`,
                en: `You walk ${Math.abs(WEEK_SUMMARY.paceFactor)}% faster than average, so walking legs are shortened and predictions get tighter.`,
              })}
            </span>
          </span>
        </section>
      </div>
    </div>
  );
}
