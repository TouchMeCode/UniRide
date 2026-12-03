"use client";

import { useState } from "react";
import { AlarmClock, BellRing, Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { MIN, useLang } from "@/lib/i18n";
import { EXAM_EXTRA_BUFFER, alertAt, leaveBy, toClock, wakeAt, type Route } from "@/lib/trip";
import type { AlertSettings } from "../flow";
import { LogoMark, ModeIcon, PhoneSheet, ScreenHeader, closeSheet } from "../parts";
import { useTrip } from "../trip-context";

const REMIND_OPTIONS = [5, 10, 15];

export function AlertSetupScreen({
  route,
  alert,
  examExtra,
  onChange,
  onSave,
  onPreview,
  onBack,
}: {
  route: Route;
  alert: AlertSettings;
  examExtra: boolean; // วันสอบ → บวกเวลาเผื่อเพิ่ม
  onChange: (next: AlertSettings) => void;
  onSave: () => void;
  onPreview: () => void;
  onBack: () => void;
}) {
  const { tr } = useLang();
  const { origin, destination } = useTrip();
  const [lineSheet, setLineSheet] = useState(false);
  const buffer = alert.buffer + (examExtra ? EXAM_EXTRA_BUFFER : 0);

  // คำนวณใหม่ทุกครั้งที่ render → ปรับค่าแล้วเห็นผลทันที ไม่ต้องกดปุ่ม "คำนวณ"
  // (ไม่เก็บผลลัพธ์ไว้ใน state เพราะเป็นค่าที่หาได้จาก state อื่นอยู่แล้ว เก็บซ้ำเสี่ยงค่าไม่ตรงกัน)
  const leave = leaveBy(alert.classStart, route, buffer);
  const remindAt = alertAt(leave, alert.remindBefore);
  const wake = wakeAt(leave, alert.prepMinutes);

  // เปลี่ยนค่าเดียว ส่วนที่เหลือคงเดิม
  function update<K extends keyof AlertSettings>(key: K, value: AlertSettings[K]) {
    onChange({ ...alert, [key]: value });
  }

  const min = tr(MIN);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "แจ้งเตือนก่อนออกเดินทาง", en: "Leave reminder" })} onBack={onBack} />

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-6">
        <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
          <ModeIcon mode={route.modes[0]} />
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold">{tr(route.title)}</span>
            <span className="tabular text-[13px] text-muted-foreground">
              {route.minMinutes}–{route.maxMinutes} {min} · {tr(origin.name)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="class-start">{tr({ th: "เวลาเข้าเรียนคาบแรก", en: "First class starts" })}</Label>
          <Input
            id="class-start"
            type="time"
            value={alert.classStart}
            // ถ้าผู้ใช้ลบเวลาจนว่าง ให้คงค่าเดิมไว้ ไม่งั้นการคำนวณจะได้ NaN
            onChange={(e) => e.target.value && update("classStart", e.target.value)}
            className="tabular h-12 rounded-xl bg-card px-3.5 text-base"
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="buffer">{tr({ th: "เผื่อเวลาเดินเข้าห้องเรียน", en: "Buffer to reach the room" })}</Label>
            <span className="tabular text-sm font-semibold">
              {alert.buffer} {min}
            </span>
          </div>
          <Slider
            id="buffer"
            min={0}
            max={30}
            step={5}
            value={[alert.buffer]}
            onValueChange={([v]) => update("buffer", v)}
            aria-label={tr({ th: "เผื่อเวลาเดินเข้าห้องเรียน (นาที)", en: "Buffer to reach the room (minutes)" })}
            className="py-2"
          />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{tr({ th: "เตือนก่อนถึงเวลาออก", en: "Remind me before leaving" })}</legend>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
            {REMIND_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => update("remindBefore", m)}
                aria-pressed={alert.remindBefore === m}
                className={cn(
                  "tabular h-10 rounded-lg text-sm transition-colors",
                  alert.remindBefore === m ? "bg-card font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {m} {min}
              </button>
            ))}
          </div>
        </fieldset>

        {/* ไอเดียใหม่: นาฬิกาปลุกคำนวณย้อนจากเวลาออก */}
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <label htmlFor="wake" className="flex cursor-pointer items-start gap-3">
            <AlarmClock className="mt-0.5 size-5 text-brand" aria-hidden="true" />
            <span className="flex flex-1 flex-col gap-1">
              <span className="text-sm font-medium">{tr({ th: "ตั้งนาฬิกาปลุกให้อัตโนมัติ", en: "Set my wake-up alarm" })}</span>
              <span className="text-xs leading-relaxed text-muted-foreground">
                {tr({ th: "ปลุกตามเวลาออกของแต่ละวัน ไม่ต้องตั้งเองทุกคืน", en: "Follows each day's leave time — no more setting it nightly" })}
              </span>
            </span>
            <Switch id="wake" checked={alert.wakeAlarm} onCheckedChange={(v) => update("wakeAlarm", v)} />
          </label>
          {alert.wakeAlarm && (
            <div className="flex flex-col gap-3 border-t pt-4">
              <div className="flex items-baseline justify-between">
                <Label htmlFor="prep">{tr({ th: "เวลาเตรียมตัว (อาบน้ำ แต่งตัว กินข้าว)", en: "Getting-ready time" })}</Label>
                <span className="tabular text-sm font-semibold">
                  {alert.prepMinutes} {min}
                </span>
              </div>
              <Slider
                id="prep"
                min={15}
                max={90}
                step={5}
                value={[alert.prepMinutes]}
                onValueChange={([v]) => update("prepMinutes", v)}
                aria-label={tr({ th: "เวลาเตรียมตัว (นาที)", en: "Getting-ready time (minutes)" })}
                className="py-2"
              />
            </div>
          )}
        </div>

        {/* ช่องทางแจ้งเตือน: ในแอปเปิดเสมอ + LINE (mockup) */}
        <section className="flex flex-col gap-2" aria-labelledby="channels-heading">
          <h2 id="channels-heading" className="text-sm font-medium">{tr({ th: "ช่องทางแจ้งเตือน", en: "Where to notify me" })}</h2>
          <div className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
            <div className="flex items-center gap-3 px-4 py-3.5">
              <BellRing className="size-5 text-brand" aria-hidden="true" />
              <span className="flex-1 text-sm">{tr({ th: "แจ้งเตือนในแอป", en: "In-app notification" })}</span>
              <Check className="size-4.5 text-brand" aria-label={tr({ th: "เปิดอยู่", en: "On" })} />
            </div>
            <label htmlFor="line-alert" className="flex cursor-pointer items-center gap-3 border-t px-4 py-3.5">
              <MessageCircle className="size-5 text-brand" aria-hidden="true" />
              <span className="flex flex-1 flex-col">
                <span className="text-sm">{tr({ th: "ส่งเข้า LINE ด้วย", en: "Also send to LINE" })}</span>
                <span className="text-xs text-muted-foreground">
                  {alert.lineConnected
                    ? tr({ th: "เชื่อมกับ LINE แล้ว", en: "LINE connected" })
                    : tr({ th: "ผ่าน LINE Official Account ของ UniRide", en: "Via the UniRide LINE Official Account" })}
                </span>
              </span>
              <Switch
                id="line-alert"
                checked={alert.lineEnabled}
                onCheckedChange={(v) => {
                  // เปิดครั้งแรกต้องเชื่อม LINE ก่อน → เปิดแผ่นเชื่อมต่อแทนการเปิดสวิตช์ทันที
                  if (v && !alert.lineConnected) setLineSheet(true);
                  else update("lineEnabled", v);
                }}
              />
            </label>
          </div>
          {alert.lineEnabled && (
            // ตัวอย่างข้อความที่จะเด้งในแชต LINE (mockup)
            <div className="flex flex-col gap-2 rounded-xl bg-muted p-3.5" aria-label={tr({ th: "ตัวอย่างข้อความใน LINE", en: "LINE message preview" })}>
              <span className="flex items-center justify-between text-xs text-muted-foreground">
                <span>LINE · UniRide</span>
                <span className="rounded bg-card px-1.5 py-px">{tr({ th: "ตัวอย่าง", en: "Preview" })}</span>
              </span>
              <div className="flex items-start gap-2">
                <LogoMark className="size-8 shrink-0" />
                <p className="rounded-2xl rounded-tl-md bg-card px-3 py-2 text-[13px] leading-relaxed">
                  {tr({
                    th: `อีก ${alert.remindBefore} นาทีควรออกแล้ว · ออกภายใน ${toClock(leave)} ไป${destination.name.th} ด้วย ${route.title.th} (${route.minMinutes}–${route.maxMinutes} นาที)`,
                    en: `Leave in ${alert.remindBefore} min · Go by ${toClock(leave)} to ${destination.name.en} by ${route.title.en} (${route.minMinutes}–${route.maxMinutes} min)`,
                  })}
                </p>
              </div>
            </div>
          )}
        </section>

        <label htmlFor="traffic" className="flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-4">
          <span className="flex flex-1 flex-col gap-1">
            <span className="text-sm font-medium">{tr({ th: "เตือนเมื่อจราจรหรือการเดินรถเปลี่ยน", en: "Alert me if traffic or service changes" })}</span>
            <span className="text-xs leading-relaxed text-muted-foreground">
              {tr({ th: "ถ้าวันนั้นเดินทางนานขึ้น แอปจะเลื่อนเวลาเตือนให้เร็วขึ้นเอง", en: "If the trip gets longer, the reminder moves earlier automatically" })}
            </span>
          </span>
          <Switch id="traffic" checked={alert.trafficAlerts} onCheckedChange={(v) => update("trafficAlerts", v)} />
        </label>

        {/* แสดงที่มาของตัวเลข: ผู้ใช้เชื่อเวลาที่แอปบอกได้ เพราะเห็นว่าคิดมาจากอะไร */}
        <section className="rounded-xl bg-accent p-4" aria-label={tr({ th: "วิธีคำนวณเวลาออก", en: "How the leave time is calculated" })}>
          <dl className="tabular flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{tr({ th: "เวลาเข้าเรียน", en: "Class starts" })}</dt>
              <dd>{alert.classStart}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">− {tr({ th: "เดินทาง (กรณีช้า)", en: "Trip (slow case)" })}</dt>
              <dd>
                {route.maxMinutes} {min}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                − {tr({ th: "เผื่อเวลา", en: "Buffer" })}
                {examExtra && ` (${tr({ th: "รวมวันสอบ", en: "incl. exam" })} +${EXAM_EXTRA_BUFFER})`}
              </dt>
              <dd>
                {buffer} {min}
              </dd>
            </div>
            <div className="mt-1 flex justify-between border-t border-brand/20 pt-2.5 text-base font-semibold text-accent-foreground">
              <dt>{tr({ th: "ออกจากหอ", en: "Leave the dorm" })}</dt>
              <dd>{toClock(leave)}</dd>
            </div>
            <div className="flex justify-between text-accent-foreground">
              <dt>{tr({ th: "แจ้งเตือน", en: "Reminder" })}</dt>
              <dd className="font-semibold">{toClock(remindAt)}</dd>
            </div>
            {alert.wakeAlarm && (
              <div className="flex justify-between text-accent-foreground">
                <dt>{tr({ th: "นาฬิกาปลุก", en: "Wake-up alarm" })}</dt>
                <dd className="font-semibold">{toClock(wake)}</dd>
              </div>
            )}
          </dl>
        </section>
      </div>

      <div className="flex shrink-0 flex-col gap-1 border-t bg-card px-4 pt-3 pb-safe">
        <Button onClick={onSave} className="h-12 w-full rounded-xl text-base">
          {tr({ th: "บันทึกการแจ้งเตือน", en: "Save reminder" })}
        </Button>
        <Button variant="ghost" onClick={onPreview} className="h-11 w-full rounded-xl text-sm text-brand">
          {tr({ th: "ดูตัวอย่างการแจ้งเตือน", en: "Preview the notification" })}
        </Button>
      </div>
      {lineSheet && (
        <PhoneSheet title={tr({ th: "เชื่อมต่อ LINE", en: "Connect LINE" })} onClose={() => setLineSheet(false)}>
          <div className="flex flex-col gap-4 pb-2">
            <ol className="flex flex-col gap-3 text-[15px]">
              <li className="flex gap-3">
                <span className="tabular inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">1</span>
                {tr({ th: "เพิ่มเพื่อน LINE Official Account ของ UniRide", en: "Add the UniRide LINE Official Account" })}
              </li>
              <li className="flex gap-3">
                <span className="tabular inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">2</span>
                {tr({ th: "กดยืนยันในแชต แอปจะส่งแจ้งเตือนเข้า LINE ตามเวลาที่ตั้งไว้", en: "Confirm in the chat; reminders will arrive in LINE on time" })}
              </li>
            </ol>
            <p className="text-xs text-muted-foreground">{tr({ th: "ต้นแบบนี้เป็นการจำลอง ยังไม่ได้เชื่อม LINE จริง", en: "This prototype simulates the connection; LINE is not really linked" })}</p>
            <Button
              onClick={() => {
                onChange({ ...alert, lineConnected: true, lineEnabled: true });
                closeSheet(() => setLineSheet(false));
              }}
              className="h-12 rounded-xl text-base"
            >
              {tr({ th: "เพิ่มเพื่อนและเชื่อมต่อ (จำลอง)", en: "Add friend & connect (demo)" })}
            </Button>
          </div>
        </PhoneSheet>
      )}
    </div>
  );
}