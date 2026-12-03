"use client";

import { BellRing, Clock3, Route as RouteIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLang, type Text } from "@/lib/i18n";
import { Peep } from "../peep";

// แต่ละหน้า: หัวข้อแบ่งเป็น ก่อน / คำเน้น (ฟ้า) / หลัง → เน้นได้แค่คำเดียวตามภาพอ้างอิง
const STEPS: { peep: string; before: Text; highlight: Text; after: Text; body: Text; chip: Text; chipIcon: typeof Clock3 }[] = [
  {
    peep: "intro-1",
    before: { th: "รู้", en: "Know " },
    highlight: { th: "เวลาที่ต้องออก", en: "when to leave" },
    after: { th: "\nก่อนออกจากบ้าน", en: "\nbefore you head out" },
    body: { th: "คำนวณจากจราจรตอนนี้ แสดงเป็นช่วงเวลาพร้อมโอกาสทันเรียน", en: "Based on live traffic, shown as a time range with on-time odds" },
    chip: { th: "ออกภายใน 08:14", en: "Leave by 08:14" },
    chipIcon: Clock3,
  },
  {
    peep: "intro-2",
    before: { th: "เทียบ", en: "Compare " },
    highlight: { th: "ทุกเส้นทาง", en: "every route" },
    after: { th: "\nในหน้าเดียว", en: "\non one screen" },
    body: { th: "รถไฟฟ้า รถเมล์ รถส่วนตัว มอเตอร์ไซค์ จักรยาน เทียบเวลา ค่าใช้จ่าย และความน่าเชื่อถือ", en: "Rail, bus, car, motorbike and bike — by time, cost and reliability" },
    chip: { th: "BTS + เดิน · ทันเรียน 94%", en: "BTS + walk · 94% on time" },
    chipIcon: RouteIcon,
  },
  {
    peep: "intro-3",
    before: { th: "เตือนให้", en: "Get a nudge " },
    highlight: { th: "ก่อนออก", en: "before you go" },
    after: { th: "\nไม่ต้องคอยดูนาฬิกา", en: "\nno clock-watching" },
    body: { th: "ตั้งครั้งเดียว แอปเตือนเมื่อถึงเวลา และเตือนอีกครั้งถ้าจราจรเปลี่ยน", en: "Set it once. We remind you, and again if traffic changes" },
    chip: { th: "อีก 10 นาทีควรออก", en: "Leave in 10 min" },
    chipIcon: BellRing,
  },
];

export function IntroScreen({ step, onNext, onSkip }: { step: number; onNext: () => void; onSkip: () => void }) {
  const { tr } = useLang();
  const content = STEPS[step];
  const ChipIcon = content.chipIcon;
  const isLast = step === STEPS.length - 1;

  return (
    <div className="pb-safe flex min-h-0 flex-1 flex-col px-6">
      <div className="flex h-12 items-center justify-between">
        <span className="text-sm font-bold tracking-wide">UNIRIDE</span>
        <button type="button" onClick={onSkip} className="-mr-3 inline-flex h-11 items-center px-3 text-sm font-medium text-muted-foreground hover:text-foreground">
          {tr({ th: "ข้าม", en: "Skip" })}
        </button>
      </div>

      {/* key={step}: React สร้างกล่องใหม่ทุกครั้งที่เปลี่ยนหน้า → animation เล่นใหม่ */}
      <div key={step} className="flex flex-1 animate-in flex-col justify-center gap-8 duration-300 fade-in slide-in-from-right-4">
        <div className="relative mx-auto">
          <Peep name={content.peep} size={210} eager />
          {/* ฟองคำพูดลอยเหนือหัวด้านขวา (ไม่ทับหน้าตัวละคร) หางชี้ลงหาตัวละคร = ตัวละครเป็นคนพูด */}
          <span className="absolute -top-7 -right-16 flex items-center gap-1 rounded-2xl rounded-bl-md border bg-card px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shadow-[0_6px_16px_-10px_rgba(21,22,28,0.35)]">
            <ChipIcon className="size-3.5 text-brand" aria-hidden="true" />
            {tr(content.chip)}
            {/* หางฟอง: สี่เหลี่ยมเล็กหมุน 45° โชว์แค่ขอบล่าง-ขวา ให้ต่อกับขอบฟองพอดี */}
            <span className="absolute -bottom-[5px] left-3 size-2.5 rotate-45 border-r border-b bg-card" aria-hidden="true" />
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="text-[30px] leading-[1.2] font-bold tracking-tight whitespace-pre-line">
            {tr(content.before)}
            <span className="text-brand">{tr(content.highlight)}</span>
            {tr(content.after)}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">{tr(content.body)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-5 pt-6">
        <div className="flex justify-center gap-1.5" role="img" aria-label={`${step + 1} / ${STEPS.length}`}>
          {STEPS.map((_, i) => (
            <span key={i} className={cn("h-1.5 rounded-full transition-all", i === step ? "w-6 bg-primary" : "w-1.5 bg-input")} />
          ))}
        </div>
        <Button onClick={onNext} className="h-12 w-full rounded-xl text-base">
          {isLast ? tr({ th: "เริ่มใช้งาน", en: "Get started" }) : tr({ th: "ถัดไป", en: "Next" })}
        </Button>
      </div>
    </div>
  );
}
