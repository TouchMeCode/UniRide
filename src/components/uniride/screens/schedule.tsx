"use client";

import { Fragment, useState } from "react";
import { CalendarCheck2, DoorOpen, Footprints, GraduationCap, House, Moon, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MIN, useLang } from "@/lib/i18n";
import { BETWEEN_CLASSES, LAST_SERVICES, TODAY_ID, WEEK, WORK_WEEK } from "@/lib/sample-data";
import { EXAM_EXTRA_BUFFER, leaveBy, toClock, toMinutes, type Route } from "@/lib/trip";
import { MODE_ICON } from "../parts";

export function ScheduleScreen({
  route,
  buffer,
  calendarConnected,
  onConnect,
}: {
  route: Route;
  buffer: number;
  calendarConnected: boolean;
  onConnect: () => void;
}) {
  const { tr, persona } = useLang();
  const [dayId, setDayId] = useState(TODAY_ID);
  // โหมดคนทำงานใช้ตารางนัดประชุมแทนตารางเรียน (หน้าจอเดิม ข้อมูลคนละชุด)
  const week = persona === "worker" ? WORK_WEEK : WEEK;
  const day = week.find((d) => d.id === dayId) ?? week[0];
  const first = day.sessions[0];
  const last = day.sessions[day.sessions.length - 1];
  const isExamDay = day.sessions.some((s) => s.exam);
  const dayBuffer = buffer + (isExamDay ? EXAM_EXTRA_BUFFER : 0);
  const leave = leaveBy(first.start, route, dayBuffer);
  const homeBy = toMinutes(last.end) + route.maxMinutes;
  const min = tr(MIN);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-6">
      <h1 className="pt-3 pb-4 text-2xl font-bold">{tr({ th: "ตารางเรียน", en: "Schedule" })}</h1>

      {/* ซิงก์ปฏิทิน (จำลอง) */}
      <div className="mb-5 flex items-center gap-3 rounded-xl border bg-card p-3.5">
        <CalendarCheck2 className={cn("size-5", calendarConnected ? "text-brand" : "text-muted-foreground")} aria-hidden="true" />
        <span className="flex flex-1 flex-col">
          <span className="text-sm font-medium">Google Calendar</span>
          <span className="text-xs text-muted-foreground">
            {calendarConnected
              ? tr({ th: "ซิงก์แล้ว · อัปเดต 07:30", en: "Synced · updated 07:30" })
              : tr({ th: "ดึงตารางเรียนมาคำนวณเวลาออกให้ทุกคาบ", en: "Import classes to time every trip" })}
          </span>
        </span>
        {calendarConnected ? (
          <RefreshCw className="size-4 text-muted-foreground" aria-label={tr({ th: "ซิงก์อยู่", en: "Syncing" })} />
        ) : (
          <Button onClick={onConnect} className="h-9 rounded-full px-3.5 text-sm">
            {tr({ th: "เชื่อมต่อ", en: "Connect" })}
          </Button>
        )}
      </div>

      <div className="mb-5 grid grid-cols-5 gap-1.5" role="group" aria-label={tr({ th: "เลือกวัน", en: "Choose a day" })}>
        {week.map((d) => {
          const exam = d.sessions.some((s) => s.exam);
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setDayId(d.id)}
              aria-pressed={d.id === dayId}
              className={cn(
                "relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl border text-sm transition-colors",
                d.id === dayId ? "border-primary bg-primary font-semibold text-primary-foreground" : "bg-card hover:bg-muted",
              )}
            >
              {tr(d.label)}
              {d.id === TODAY_ID && <span className="text-[10px] opacity-75">{tr({ th: "วันนี้", en: "Today" })}</span>}
              {exam && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-urgent" aria-label={tr({ th: "มีสอบ", en: "Exam" })} />}
            </button>
          );
        })}
      </div>

      {isExamDay && (
        <div className="mb-4 flex items-start gap-3 rounded-xl bg-accent px-3.5 py-3 text-accent-foreground">
          <GraduationCap className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
          <span className="text-sm">
            <b className="font-semibold">{tr({ th: "โหมดวันสอบ", en: "Exam mode" })}</b> ·{" "}
            {tr({
              th: `เผื่อเวลาเพิ่ม ${EXAM_EXTRA_BUFFER} นาที และเตือนตั้งแต่คืนก่อน 21:00`,
              en: `${EXAM_EXTRA_BUFFER} extra minutes, plus a reminder at 21:00 the night before`,
            })}
          </span>
        </div>
      )}

      {/* ไทม์ไลน์ของวัน: ออกจากหอ → คาบเรียน → ย้ายตึก → คาบเรียน → กลับบ้าน */}
      <ol className="flex flex-col gap-2">
        <TimelineItem icon={DoorOpen} time={toClock(leave)} title={tr({ th: "ออกจากหอ", en: "Leave the dorm" })} detail={`${tr(route.title)} · ${route.minMinutes}–${route.maxMinutes} ${min}`} emphasis />
        {day.sessions.map((s, i) => {
          const next = day.sessions[i + 1];
          return (
            // Fragment: คืนหลาย <li> ต่อกันโดยไม่มีกล่องครอบ (ห้ามมี <li> ซ้อนใน <li>)
            <Fragment key={`${s.code}-${s.start}`}>
              <li className={cn("flex gap-3 rounded-xl border bg-card p-3.5", s.exam && "border-urgent/40")}>
                <span className="tabular w-12 shrink-0 text-sm font-semibold">{s.start}</span>
                <span className="flex flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-2 text-[15px] font-semibold">
                    {s.code}
                    {s.exam && <span className="rounded bg-urgent-soft px-1.5 py-px text-[11px] font-semibold text-urgent">{tr({ th: "สอบ", en: "Exam" })}</span>}
                  </span>
                  <span className="text-[13px] text-muted-foreground">
                    {tr(s.name)} · {tr(s.room)}
                  </span>
                  <span className="tabular text-xs text-muted-foreground">
                    {s.start}–{s.end}
                  </span>
                </span>
              </li>
              {next && (
                <TimelineItem
                  icon={Footprints}
                  time={s.end}
                  title={tr({ th: `ย้าย ${tr(BETWEEN_CLASSES.from)} → ${tr(BETWEEN_CLASSES.to)}`, en: `${tr(BETWEEN_CLASSES.from)} → ${tr(BETWEEN_CLASSES.to)}` })}
                  detail={tr({
                    th: `เดิน ${BETWEEN_CLASSES.walkMinutes} นาที · พักได้ ${toMinutes(next.start) - toMinutes(s.end) - BETWEEN_CLASSES.walkMinutes} นาที`,
                    en: `${BETWEEN_CLASSES.walkMinutes} min walk · ${toMinutes(next.start) - toMinutes(s.end) - BETWEEN_CLASSES.walkMinutes} min free`,
                  })}
                />
              )}
            </Fragment>
          );
        })}
        <TimelineItem
          icon={House}
          time={last.end}
          title={tr({ th: "กลับหอ", en: "Head home" })}
          detail={tr({ th: `ถึงหอไม่เกิน ${toClock(homeBy)} ถ้าออกทันที`, en: `Home by ${toClock(homeBy)} if you leave right away` })}
        />
      </ol>

      <section className="mt-5 flex flex-col gap-2 rounded-xl border bg-card p-4" aria-labelledby="last-heading">
        <h2 id="last-heading" className="flex items-center gap-2 text-sm font-semibold">
          <Moon className="size-4 text-brand" aria-hidden="true" />
          {tr({ th: "รอบสุดท้ายขากลับ", en: "Last trips home" })}
        </h2>
        <ul className="flex flex-col gap-1.5">
          {LAST_SERVICES.map((s) => {
            const Icon = MODE_ICON[s.mode];
            return (
              <li key={s.label.en} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2">
                  <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                  {tr(s.label)}
                </span>
                <span className="tabular font-semibold">{s.time}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function TimelineItem({ icon: Icon, time, title, detail, emphasis = false }: { icon: typeof House; time: string; title: string; detail: string; emphasis?: boolean }) {
  return (
    <li className={cn("flex items-center gap-3 rounded-xl px-3.5 py-2.5", emphasis ? "bg-hero text-hero-foreground" : "bg-muted")}>
      <span className="tabular w-12 shrink-0 text-sm font-semibold">{time}</span>
      <Icon className={cn("size-4 shrink-0", emphasis ? "text-white/80" : "text-muted-foreground")} aria-hidden="true" />
      <span className="flex flex-col">
        <span className="text-sm font-medium">{title}</span>
        <span className={cn("text-xs", emphasis ? "text-white/70" : "text-muted-foreground")}>{detail}</span>
      </span>
    </li>
  );
}
