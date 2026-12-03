"use client";

// ชิ้นส่วนเล็ก ๆ ที่หลายหน้าจอใช้ร่วมกัน
import { useCallback, useEffect, useRef } from "react";
import {
  Bike,
  BatteryFull,
  Motorbike,
  Bookmark,
  Bus,
  CalendarDays,
  Car,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Footprints,
  House,
  Signal,
  TrainFront,
  TriangleAlert,
  User,
  Users,
  Wifi,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang, type Text } from "@/lib/i18n";
import { confidenceLevel, toClock, type Confidence, type LegMode, type Route } from "@/lib/trip";

// ---------- ไอคอนประเภทการเดินทาง: สีเดียวทั้งหมด แยกกันด้วยรูปไอคอน ----------

export const MODE_ICON: Record<LegMode, LucideIcon> = {
  rail: TrainFront,
  bus: Bus,
  car: Car,
  motorbike: Motorbike,
  bike: Bike,
  walk: Footprints,
};

export function ModeIcon({ mode, className }: { mode: LegMode; className?: string }) {
  const Icon = MODE_ICON[mode];
  return (
    <span
      className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground", className)}
      aria-hidden="true"
    >
      <Icon className="size-5" strokeWidth={1.75} />
    </span>
  );
}

// ไอคอนในวงกลมสำหรับรายการเมนูทั่วไป (สีเดียวกับไอคอนประเภทรถ)
export function IconBadge({ icon: Icon, tone = "brand", className }: { icon: LucideIcon; tone?: "brand" | "urgent" | "warn"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
        tone === "brand" && "bg-accent text-accent-foreground",
        tone === "urgent" && "bg-urgent-soft text-urgent",
        tone === "warn" && "bg-warn-soft text-warn",
        className,
      )}
      aria-hidden="true"
    >
      <Icon className="size-5" strokeWidth={1.75} />
    </span>
  );
}

// ---------- ป้ายโอกาสทันเรียน ----------
// สื่อสถานะด้วย ไอคอน + คำ + สี พร้อมกัน ไม่พึ่งสีอย่างเดียว

const CONFIDENCE_STYLE: Record<Confidence, { icon: LucideIcon; className: string; word: Text }> = {
  ok: { icon: CircleCheck, className: "bg-ok-soft text-ok", word: { th: "ทันเรียน", en: "On time" } },
  warn: { icon: CircleAlert, className: "bg-warn-soft text-warn", word: { th: "เสี่ยงบ้าง", en: "Some risk" } },
  // แกว่งสูงยังไม่ใช่ "ด่วน" จึงใช้สีระวัง (เหลือง) ไม่ใช้แดง แยกจาก warn ด้วยไอคอนและคำ
  risk: { icon: TriangleAlert, className: "bg-warn-soft text-warn", word: { th: "แกว่งสูง", en: "Unsteady" } },
};

export function ConfidencePill({ reliability, className }: { reliability: number; className?: string }) {
  const { tr } = useLang();
  const style = CONFIDENCE_STYLE[confidenceLevel(reliability)];
  const Icon = style.icon;
  return (
    <span
      className={cn(
        "tabular inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        style.className,
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {tr(style.word)} {reliability}%
    </span>
  );
}

// ---------- แถบช่วงเวลาถึงมหาวิทยาลัย ----------
// วาดด้วย div + เปอร์เซ็นต์ แทน chart library เพราะมีแค่แถบเดียว ไม่คุ้มเพิ่ม dependency

export function ArrivalBand({
  leave,
  route,
  classStart,
  onHero = false,
}: {
  leave: number;
  route: Route;
  classStart: number;
  onHero?: boolean;
}) {
  const { tr } = useLang();
  const earliest = leave + route.minMinutes;
  const latest = leave + route.maxMinutes;
  const windowStart = Math.min(earliest, classStart) - 15;
  const windowEnd = Math.max(latest, classStart) + 10;
  const span = windowEnd - windowStart;
  const pct = (m: number) => ((m - windowStart) / span) * 100;
  const late = latest > classStart;

  return (
    <div className="flex flex-col gap-1.5">
      <div className={cn("relative h-7 rounded-md", onHero ? "bg-white/12" : "bg-muted")}>
        <div
          className={cn("absolute inset-y-1.5 rounded-sm", onHero ? "bg-white/90" : "bg-primary")}
          style={{ left: `${pct(earliest)}%`, width: `${pct(latest) - pct(earliest)}%` }}
        />
        <div
          className={cn("absolute -inset-y-1 w-0.5 rounded-full", onHero ? "bg-signal" : late ? "bg-urgent" : "bg-foreground")}
          style={{ left: `${pct(classStart)}%` }}
        />
      </div>
      {/* ข้อความวางซ้าย-ขวาแบบ flex ไม่วางตาม % เพื่อไม่ให้ทับกันเมื่อแถบกับเส้นเข้าเรียนอยู่ชิดกัน */}
      <div className={cn("tabular flex justify-between gap-2 text-xs", onHero ? "text-white/80" : "text-muted-foreground")}>
        <span className="flex items-center gap-1.5">
          <span className={cn("inline-block h-2 w-3 rounded-[2px]", onHero ? "bg-white/90" : "bg-primary")} />
          {tr({ th: "ถึง", en: "Arrive" })} {toClock(earliest)}–{toClock(latest)}
        </span>
        <span className="flex items-center gap-1.5">
          <span className={cn("inline-block h-3 w-0.5 rounded-full", onHero ? "bg-signal" : late ? "bg-urgent" : "bg-foreground")} />
          {tr({ th: "เข้าเรียน", en: "Class" })} {toClock(classStart)}
        </span>
      </div>
    </div>
  );
}

// ---------- แถบสถานะของโทรศัพท์ (จำลอง) ----------

export function StatusBar({ time, offline }: { time: string; offline: boolean }) {
  return (
    <div className="tabular flex h-11 shrink-0 items-center justify-between px-7 text-[13px] font-semibold" aria-hidden="true">
      <span>{time}</span>
      <span className="flex items-center gap-1.5">
        <Signal className="size-3.5" />
        {offline ? <WifiOff className="size-3.5" /> : <Wifi className="size-3.5" />}
        <BatteryFull className="size-5" />
      </span>
    </div>
  );
}

// ---------- หัวหน้าจอย่อย (มีปุ่มย้อนกลับ) ----------

export function ScreenHeader({ title, onBack, action }: { title: string; onBack: () => void; action?: React.ReactNode }) {
  const { tr } = useLang();
  return (
    <div className="flex h-14 shrink-0 items-center gap-1 px-2">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
        aria-label={tr({ th: "ย้อนกลับ", en: "Back" })}
      >
        <ChevronLeft className="size-6" />
      </button>
      <h1 className="flex-1 truncate text-base font-semibold">{title}</h1>
      {action}
    </div>
  );
}

// ---------- เมนูล่าง (5 แท็บ ตามกฎไม่เกิน 5) ----------

export type Tab = "home" | "schedule" | "community" | "saved" | "profile";

const TABS: { id: Tab; label: Text; icon: LucideIcon }[] = [
  { id: "home", label: { th: "หน้าหลัก", en: "Home" }, icon: House },
  { id: "schedule", label: { th: "ตารางเรียน", en: "Schedule" }, icon: CalendarDays },
  { id: "community", label: { th: "ชุมชน", en: "Community" }, icon: Users },
  { id: "saved", label: { th: "บันทึก", en: "Saved" }, icon: Bookmark },
  { id: "profile", label: { th: "ฉัน", en: "Me" }, icon: User },
];

export function BottomNav({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) {
  const { tr } = useLang();
  return (
    <nav className="pb-safe-nav grid shrink-0 grid-cols-5 border-t bg-card lg:pb-5" aria-label={tr({ th: "เมนูหลัก", en: "Main menu" })}>
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] transition-colors focus-visible:bg-muted focus-visible:outline-none",
              isActive ? "font-semibold text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-5" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
            {tr(tab.label)}
          </button>
        );
      })}
    </nav>
  );
}

// ---------- แผ่นเลื่อนขึ้นจากด้านล่าง (bottom sheet) ภายในกรอบโทรศัพท์ ----------
// ไม่ใช้ Sheet ของ shadcn เพราะตัวนั้นลอยอยู่บนทั้งหน้าเว็บ (portal ไป body) จะหลุดออกนอกกรอบโทรศัพท์

//
// ปุ่ม back ของมือถือ: ตอนเปิดแผ่นจะเพิ่มรายการในประวัติ (hash เดิม + ป้าย sheet)
// กด back → เบราว์เซอร์ยิง "popstate" → เราปิดแผ่น (hash ไม่เปลี่ยน จึงยังอยู่หน้าเดิม)
// ปิดด้วยปุ่ม X / พื้นหลัง / Esc → เรียก history.back() ให้ประวัติตรงกัน แล้วปิดผ่านทางเดียวกัน

type SheetState = { uniride?: boolean; sheet?: boolean } | null;

// ปิดแผ่นจากที่ไหนก็ได้ (เช่นปุ่มบันทึกในแผ่น) ให้ผ่านประวัติของเบราว์เซอร์เหมือนกันทุกทาง
export function closeSheet(onClose: () => void) {
  if ((window.history.state as SheetState)?.sheet) window.history.back();
  else onClose();
}

export function PhoneSheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const { tr } = useLang();
  // เก็บ onClose ล่าสุดไว้ใน ref → listener ที่ผูกครั้งเดียวเรียกฟังก์ชันล่าสุดได้เสมอ
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    // เช็กก่อน push: โหมด dev ของ React เรียก effect 2 รอบ ถ้าไม่เช็กจะได้รายการซ้ำ
    if (!(window.history.state as SheetState)?.sheet) {
      window.history.pushState({ uniride: true, sheet: true }, "", window.location.hash);
    }
    const onPop = () => onCloseRef.current();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const requestClose = useCallback(() => closeSheet(() => onCloseRef.current()), []);

  // กด Esc เพื่อปิด (ผู้ใช้คีย์บอร์ดต้องปิดได้โดยไม่ต้องใช้เมาส์)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") requestClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [requestClose]);

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label={tr({ th: "ปิด", en: "Close" })} onClick={requestClose} className="absolute inset-0 animate-in bg-black/40 duration-200 fade-in" />
      <div className="relative flex max-h-[85%] animate-in flex-col rounded-t-3xl bg-card pb-safe duration-300 slide-in-from-bottom-10">
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label={tr({ th: "ปิด", en: "Close" })}
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-full hover:bg-muted"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto px-5">{children}</div>
      </div>
    </div>
  );
}

// แถบแจ้งสถานการณ์: tone กำหนดสีตามความด่วน (แดงเฉพาะเรื่องด่วน)
export function Banner({
  tone,
  icon: Icon,
  title,
  detail,
  onClick,
}: {
  tone: "urgent" | "warn" | "brand" | "neutral";
  icon: LucideIcon;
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

// ---------- ป้ายเล็กบอกเฟส (ใช้ในโน้ตพรีเซนต์และหน้ารวมฟีเจอร์) ----------

export function SoonTag({ children }: { children: React.ReactNode }) {
  return <span className="rounded bg-muted px-1.5 py-px text-[11px] whitespace-nowrap text-muted-foreground">{children}</span>;
}

// ---------- โลโก้ ----------
// สัญลักษณ์: จุดต้นทาง → เส้นโค้ง → จุดปลายทาง (= การเดินทางที่รู้ล่วงหน้า)

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="13" fill="var(--hero)" />
      <path d="M14 33c0-8 20-6 20-15" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="14" cy="33" r="4" fill="#fff" />
      <circle cx="34" cy="16" r="4.5" fill="var(--signal)" />
    </svg>
  );
}
