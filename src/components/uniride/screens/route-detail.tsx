"use client";

import { useState } from "react";
import { Accessibility, BellRing, Bookmark, BookmarkCheck, Box, Send, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BAHT, FREE, KM, MIN, useLang } from "@/lib/i18n";
import { leaveBy, toClock, toMinutes, type Leg, type Route } from "@/lib/trip";
import type { AlertSettings } from "../flow";
import { Campus3D } from "../campus-3d";
import { ArrivalBand, ConfidencePill, ModeIcon, ScreenHeader } from "../parts";
import { RouteMap } from "../route-map";
import { useTrip } from "../trip-context";

export function RouteDetailScreen({
  route,
  alert,
  buffer,
  isSaved,
  stepFreeOnly,
  onToggleSave,
  onShare,
  onBack,
  onSetAlert,
}: {
  route: Route;
  alert: AlertSettings;
  buffer: number;
  isSaved: boolean;
  stepFreeOnly: boolean;
  onToggleSave: () => void;
  onShare: () => void;
  onBack: () => void;
  onSetAlert: () => void;
}) {
  const { tr, lang } = useLang();
  const { origin, destination, plan } = useTrip();
  const [tilted, setTilted] = useState(true); // เปิดมาเป็น 3D, สลับเป็น 2D ได้
  const leave = leaveBy(alert.classStart, route, buffer);
  const classStart = toMinutes(alert.classStart);

  // ใช้ for loop ธรรมดา (ไม่ใช้ .map ที่แอบแก้ตัวแปรข้างนอก) เพราะ React ห้ามแก้ค่าภายใน callback ระหว่าง render
  const timeline: { leg: Leg; start: number }[] = [];
  let clock = leave;
  for (const leg of route.legs) {
    timeline.push({ leg, start: clock });
    clock += leg.minutes;
  }

  const stats = [
    { label: tr({ th: "เวลาเดินทาง", en: "Travel time" }), value: `${route.minMinutes}–${route.maxMinutes}`, unit: tr(MIN) },
    { label: tr({ th: "ระยะทาง", en: "Distance" }), value: String(route.distanceKm), unit: tr(KM) },
    {
      label: tr({ th: "ค่าใช้จ่าย", en: "Cost" }),
      value: route.costBaht === 0 ? tr(FREE) : String(route.costBaht),
      unit: route.costBaht === 0 ? "" : tr(BAHT),
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader
        title={tr({ th: "รายละเอียดเส้นทาง", en: "Route details" })}
        onBack={onBack}
        action={
          <>
            <button
              type="button"
              onClick={onShare}
              aria-label={tr({ th: "ส่ง ETA ให้เพื่อน", en: "Share ETA" })}
              className="inline-flex size-11 items-center justify-center rounded-full hover:bg-muted"
            >
              <Send className="size-5" />
            </button>
            <button
              type="button"
              onClick={onToggleSave}
              aria-pressed={isSaved}
              aria-label={isSaved ? tr({ th: "นำออกจากเส้นทางโปรด", en: "Remove from saved" }) : tr({ th: "บันทึกเป็นเส้นทางโปรด", en: "Save route" })}
              className="inline-flex size-11 items-center justify-center rounded-full hover:bg-muted"
            >
              {isSaved ? <BookmarkCheck className="size-[22px] text-brand" /> : <Bookmark className="size-[22px]" />}
            </button>
          </>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative">
          <RouteMap mode={route.modes[0]} tilted={tilted} className="aspect-[360/210] w-full" />
          {/* ปุ่มสลับ 2D/3D มีข้อความกำกับ ไม่ใช่ไอคอนเปล่า */}
          <button
            type="button"
            onClick={() => setTilted((v) => !v)}
            aria-pressed={tilted}
            className="absolute right-3 bottom-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-card px-3 text-xs font-semibold shadow-sm ring-1 ring-border"
          >
            {tilted ? <Square className="size-3.5" aria-hidden="true" /> : <Box className="size-3.5" aria-hidden="true" />}
            {tilted ? "2D" : "3D"}
          </button>
        </div>

        <div className="flex flex-col gap-6 px-4 pt-5 pb-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{tr(route.title)}</h2>
              <ConfidencePill reliability={route.reliability} />
            </div>
            <p className="text-sm text-muted-foreground">
              {tr(origin.name)} → {tr(destination.name)}
            </p>
          </div>

          <dl className="grid grid-cols-3 divide-x rounded-xl border bg-card py-3 text-center">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col gap-0.5 px-2">
                <dt className="text-xs text-muted-foreground">{s.label}</dt>
                <dd className="tabular text-lg font-semibold">
                  {s.value} <span className="text-xs font-normal text-muted-foreground">{s.unit}</span>
                </dd>
              </div>
            ))}
          </dl>

          <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            {/* บอกตามจริงว่า "โอกาส" เท่าไร ไม่สัญญาว่าทันแน่นอน */}
            {/* ลำดับคำไทยกับอังกฤษต่างกัน จึงเขียนแยกเป็นประโยคเต็มของแต่ละภาษา ไม่ต่อเป็นท่อน ๆ */}
            <p className="tabular text-sm">
              {lang === "th" ? (
                <>
                  ออกภายใน <b className="font-semibold">{toClock(leave)}</b> {tr({ th: "มีโอกาสถึงก่อนเข้าเรียน", en: "" })}{" "}
                  <b className="font-semibold">{alert.classStart}</b> ประมาณ <b className="font-semibold">{route.reliability}%</b>
                </>
              ) : (
                <>
                  Leave by <b className="font-semibold">{toClock(leave)}</b> for about a <b className="font-semibold">{route.reliability}%</b> chance of
                  making {tr({ th: "", en: "class at" })} <b className="font-semibold">{alert.classStart}</b>
                </>
              )}
            </p>
            <ArrivalBand leave={leave} route={route} classStart={classStart} />
            <p className="text-xs text-muted-foreground">{tr(route.note)}</p>
          </section>

          {stepFreeOnly && (
            <p className="flex items-start gap-2 rounded-xl bg-accent px-3.5 py-3 text-sm text-accent-foreground">
              <Accessibility className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {tr(route.accessNote)}
            </p>
          )}

          <section aria-labelledby="steps-heading" className="flex flex-col gap-3">
            <h3 id="steps-heading" className="text-base font-semibold">
              {tr({ th: "ขั้นตอนการเดินทาง", en: "Step by step" })}
            </h3>
            <ol className="flex flex-col">
              {timeline.map(({ leg, start }, i) => (
                <li key={i} className="grid grid-cols-[48px_40px_1fr] gap-x-3">
                  <span className="tabular pt-2.5 text-right text-[13px] text-muted-foreground">{toClock(start)}</span>
                  <span className="flex flex-col items-center">
                    <ModeIcon mode={leg.mode} />
                    {/* เส้นเชื่อม: เดิน = เส้นประ, รถ = เส้นทึบ (สีเดียวกัน แยกด้วยรูปแบบเส้น) */}
                    <span
                      className={cn(
                        "my-1 w-0.5 flex-1",
                        leg.mode === "walk" ? "bg-[repeating-linear-gradient(to_bottom,var(--input)_0_3px,transparent_3px_7px)]" : "bg-brand",
                      )}
                    />
                  </span>
                  <span className="flex flex-col gap-0.5 pt-1.5 pb-5">
                    <span className="text-[15px] font-medium">{tr(leg.title)}</span>
                    <span className="text-[13px] text-muted-foreground">
                      {tr(leg.detail)} ·{" "}
                      <span className="tabular">
                        {leg.minutes} {tr(MIN)}
                      </span>
                    </span>
                  </span>
                </li>
              ))}
              <li className="grid grid-cols-[48px_40px_1fr] gap-x-3">
                <span className="tabular pt-2.5 text-right text-[13px] font-semibold">{toClock(clock)}</span>
                <span className="flex justify-center pt-2.5">
                  <span className="size-4 rounded-full border-4 border-primary bg-card" />
                </span>
                <span className="pt-1.5 text-[15px] font-semibold">
                  {tr({ th: "ถึงมหาวิทยาลัย", en: "Arrive on campus" })}
                </span>
              </li>
            </ol>
            <p className="text-xs text-muted-foreground">
              {tr({ th: "เวลาในไทม์ไลน์คิดจากวันที่การเดินทางคล่องตัว", en: "Timeline assumes a smooth day" })}
            </p>
          </section>

          <section aria-labelledby="campus-heading" className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <div className="flex flex-col gap-0.5">
              <h3 id="campus-heading" className="text-base font-semibold">
                {tr({ th: "จากประตูถึงห้องเรียน", en: "Gate to classroom" })}
              </h3>
              <p className="text-xs text-muted-foreground">{tr(plan.room)}</p>
            </div>
            <Campus3D />
          </section>
        </div>
      </div>

      <div className="shrink-0 border-t bg-card px-4 pt-3 pb-safe">
        <Button onClick={onSetAlert} className="h-12 w-full gap-2 rounded-xl text-base">
          <BellRing className="size-5" aria-hidden="true" />
          {tr({ th: "ใช้เส้นทางนี้และตั้งแจ้งเตือน", en: "Use this route & set reminder" })}
        </Button>
      </div>
    </div>
  );
}
