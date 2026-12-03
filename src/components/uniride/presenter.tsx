"use client";

// แผงสำหรับคนพรีเซนต์ (แสดงเฉพาะจอใหญ่): โน้ตด้านซ้าย + รายการหน้าจอด้านขวา
// แยกจาก prototype.tsx เพราะไม่ใช่ส่วนหนึ่งของแอปจริง วันทำแอปจริงลบไฟล์นี้ทิ้งได้ทั้งไฟล์

import { useRef } from "react";
import { ArrowLeft, ArrowRight, BellRing, Briefcase, CloudRain, GraduationCap, Moon, QrCode, Sun, TriangleAlert, WifiOff } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useLang, type Lang } from "@/lib/i18n";
import { FLOW, PHASE_NAME, type Phase, type ScreenId, type ScreenNote, type Simulation } from "./flow";
import { LogoMark } from "./parts";

const PHASES: Phase[] = [1, 2, 3, 4];

export function NotesPanel({
  note,
  index,
  sim,
  onSim,
  onPush,
  isDark,
  onToggleDark,
  onTogglePersona,
}: {
  note: ScreenNote;
  index: number;
  sim: Simulation;
  onSim: (next: Simulation) => void;
  onPush: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  onTogglePersona: () => void;
}) {
  // โน้ตพรีเซนต์ใช้ trBase: เป็นคำอธิบายการออกแบบ ไม่ใช่ข้อความในแอป จึงไม่แทนคำตามโหมดคนทำงาน
  const { trBase: tr, lang, setLang, persona } = useLang();

  const scenarios: { key: keyof Simulation; icon: typeof CloudRain; label: string }[] = [
    { key: "disruption", icon: TriangleAlert, label: tr({ th: "รถไฟฟ้าขัดข้อง", en: "Rail disruption" }) },
    { key: "rain", icon: CloudRain, label: tr({ th: "ฝนตก", en: "Rain" }) },
    { key: "exam", icon: GraduationCap, label: tr({ th: "วันสอบ", en: "Exam day" }) },
    { key: "offline", icon: WifiOff, label: tr({ th: "ออฟไลน์", en: "Offline" }) },
  ];

  return (
    <aside className="no-scrollbar hidden max-h-[calc(100dvh-48px)] flex-col gap-7 overflow-y-auto py-2 lg:flex">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <LogoMark className="size-9" />
          <div className="flex flex-col">
            <span className="font-bold">UniRide</span>
            <span className="text-xs text-muted-foreground">{tr({ th: "ต้นแบบ · DSG121", en: "Prototype · DSG121" })}</span>
          </div>
        </div>
        {/* สลับภาษา/ธีมเร็ว ๆ ระหว่างพรีเซนต์ (ในแอปจริงอยู่ที่หน้าตั้งค่า) */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setLang((lang === "th" ? "en" : "th") as Lang)}
            className="tabular inline-flex h-9 items-center rounded-lg border bg-card px-2.5 text-xs font-semibold hover:bg-muted"
            aria-label={tr({ th: "สลับภาษา", en: "Switch language" })}
          >
            {lang === "th" ? "TH" : "EN"}
          </button>
          <button
            type="button"
            onClick={onTogglePersona}
            aria-pressed={persona === "worker"}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border bg-card px-2.5 text-xs font-semibold whitespace-nowrap hover:bg-muted"
            aria-label={tr({ th: "สลับนักศึกษา / คนทำงาน", en: "Switch student / worker" })}
          >
            {persona === "worker" ? <Briefcase className="size-4" /> : <GraduationCap className="size-4" />}
            {persona === "worker" ? tr({ th: "คนทำงาน", en: "Worker" }) : tr({ th: "นักศึกษา", en: "Student" })}
          </button>
          <button
            type="button"
            onClick={onToggleDark}
            className="inline-flex size-9 items-center justify-center rounded-lg border bg-card hover:bg-muted"
            aria-label={tr({ th: "สลับโหมดมืด", en: "Toggle dark mode" })}
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        </div>
      </div>

      <div key={note.id} className="flex animate-in flex-col gap-5 duration-300 fade-in">
        <div className="flex flex-col gap-2">
          <span className="tabular text-xs font-medium tracking-wide text-muted-foreground">
            {tr({ th: "หน้าจอ", en: "Screen" })} {index + 1} / {FLOW.length}
          </span>
          <h2 className="text-2xl leading-tight font-bold text-balance">{tr(note.label)}</h2>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-md bg-card px-2 py-1 text-xs font-medium ring-1 ring-border">{tr(PHASE_NAME[note.phase])}</span>
            {note.isNew && (
              <span className="rounded-md bg-accent px-2 py-1 text-xs font-medium text-accent-foreground">{tr({ th: "ไอเดียใหม่", en: "New idea" })}</span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground">{tr({ th: "ปัญหาที่แก้", en: "Problem" })}</h3>
          <p className="text-[15px] leading-relaxed">{tr(note.problem)}</p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground">{tr({ th: "การตัดสินใจออกแบบ", en: "Design decisions" })}</h3>
          <ul className="flex flex-col gap-2.5">
            {note.decisions.map((d) => (
              <li key={d.en} className="flex gap-2.5 text-sm leading-relaxed">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                {tr(d)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-3">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground">{tr({ th: "จำลองสถานการณ์", en: "Simulate" })}</h3>
        <div className="grid grid-cols-2 gap-2">
          {scenarios.map((s) => {
            const Icon = s.icon;
            return (
              <label key={s.key} htmlFor={`sim-${s.key}`} className="flex cursor-pointer items-center gap-2 rounded-lg border bg-card px-2.5 py-2 text-[13px]">
                <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                <span className="flex-1">{s.label}</span>
                <Switch id={`sim-${s.key}`} size="sm" checked={sim[s.key]} onCheckedChange={(v) => onSim({ ...sim, [s.key]: v })} />
              </label>
            );
          })}
        </div>
        {/* เครื่องมือคนพรีเซนต์: จำลองแจ้งเตือน + QR ให้คนดูสแกนลองเอง */}
        <div className="flex gap-2">
          <button type="button" onClick={onPush} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:opacity-90">
            <BellRing className="size-4" aria-hidden="true" />
            {tr({ th: "จำลองการแจ้งเตือน", en: "Simulate notification" })}
          </button>
          <QrButton />
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <kbd className="inline-flex size-6 items-center justify-center rounded border bg-card">
            <ArrowLeft className="size-3" />
          </kbd>
          <kbd className="inline-flex size-6 items-center justify-center rounded border bg-card">
            <ArrowRight className="size-3" />
          </kbd>
          {tr({ th: "เปลี่ยนหน้าจอ · ข้อมูลทั้งหมดเป็นตัวอย่าง", en: "Change screen · all data is sample data" })}
        </p>
      </div>
    </aside>
  );
}

export function FlowNav({ current, onGo }: { current: ScreenId; onGo: (id: ScreenId) => void }) {
  const { trBase: tr } = useLang();

  return (
    <nav className="no-scrollbar hidden max-h-[calc(100dvh-48px)] flex-col gap-2.5 overflow-y-auto py-2 lg:flex" aria-label={tr({ th: "ลำดับหน้าจอ", en: "Screens" })}>
      {PHASES.map((phase) => (
        <div key={phase} className="flex flex-col">
          <span className="mb-0.5 px-2.5 text-[11px] font-semibold tracking-wide text-muted-foreground">{tr(PHASE_NAME[phase])}</span>
          {FLOW.filter((n) => n.phase === phase).map((n) => {
            // เลขลำดับต่อเนื่องข้ามทุกเฟส = ตำแหน่งใน FLOW (FLOW เรียงตามเฟสอยู่แล้ว)
            const number = FLOW.indexOf(n) + 1;
            const active = n.id === current;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => onGo(n.id)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex h-[26px] items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] transition-colors",
                  active ? "bg-card font-semibold shadow-sm" : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "tabular inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10px]",
                    active ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-border",
                  )}
                >
                  {number}
                </span>
                <span className="truncate">{tr(n.label)}</span>
                {n.isNew && <span className="ml-auto size-1.5 shrink-0 rounded-full bg-brand" aria-label={tr({ th: "ไอเดียใหม่", en: "New idea" })} />}
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

// ปุ่ม QR: กดแล้วขึ้น QR ใหญ่กลางจอ ให้คนดูทั้งห้องสแกนลองแอปเองได้ระหว่างพรีเซนต์
// ใช้ <dialog> ของเบราว์เซอร์เอง: showModal() วางไว้บนสุดของหน้า กด Esc ปิดได้ และกันการกดสิ่งที่อยู่ข้างหลังให้เอง
// ภาพ QR เป็นไฟล์คงที่ใน public/ (ชี้ไปลิงก์ production) จึงไม่ต้องเพิ่มไลบรารีสร้าง QR เข้ามาในแอป
function QrButton() {
  const { tr } = useLang();
  const dialogRef = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border bg-card px-3.5 text-sm font-medium hover:bg-muted"
        aria-label={tr({ th: "แสดง QR ให้ลองใช้", en: "Show QR code to try it" })}
      >
        <QrCode className="size-4" aria-hidden="true" />
        QR
      </button>
      <dialog
        ref={dialogRef}
        onClick={() => dialogRef.current?.close()}
        aria-label={tr({ th: "สแกนเพื่อลองใช้ UniRide", en: "Scan to try UniRide" })}
        className="m-auto cursor-pointer rounded-3xl bg-white p-8 text-center text-[#14213d] backdrop:bg-black/80"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ไฟล์ SVG เล็ก ไม่ต้องผ่านตัวย่อภาพของ Next */}
        <img src="/qr-uniride.svg" alt="" className="block size-[min(62vh,480px)]" />
        <p className="mt-5 text-3xl font-bold">{tr({ th: "สแกนเพื่อลองใช้", en: "Scan to try it" })}</p>
        <p className="mt-1 text-lg text-[#5b6475]">uniride-seven.vercel.app</p>
      </dialog>
    </>
  );
}
