"use client";

import { useState } from "react";
import { Bus, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { SHUTTLE, SPONSOR } from "@/lib/sample-data";
import { ScreenHeader } from "../parts";

// รถรับส่งในมหาวิทยาลัย: แผนที่สดตอนรอรถ + เส้นป้ายแนวตั้ง
export function ShuttleScreen({ urgent, onSaveCoupon, onBack }: { urgent: boolean; onSaveCoupon: () => void; onBack: () => void }) {
  const { tr } = useLang();
  // ซ่อน/เก็บคูปองเป็นสถานะของหน้านี้เท่านั้น (ต้นแบบ) ของจริงจะจำไว้ต่อผู้ใช้
  const [adHidden, setAdHidden] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "รถรับส่งในมหาวิทยาลัย", en: "Campus shuttle" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-2 pb-6">
        <div className="flex items-center justify-between rounded-2xl bg-hero p-5 text-hero-foreground">
          <div className="flex flex-col">
            <span className="text-sm text-white/70">{tr(SHUTTLE.line)}</span>
            <span className="text-lg font-semibold">{tr({ th: "ถึงป้ายอาคาร 11 ใน", en: "At Bldg 11 stop in" })}</span>
          </div>
          <span className="tabular text-4xl font-bold">
            {SHUTTLE.etaMinutes}
            <span className="ml-1 text-base font-medium">{tr({ th: "นาที", en: "min" })}</span>
          </span>
        </div>

        {/* แผนที่สดตอนรอรถ: รถมีโลโก้สปอนเซอร์เล็ก ๆ (โฆษณาที่กลมกลืน ไม่บังข้อมูลรถหรือเวลา) */}
        <section className="flex flex-col gap-2" aria-label={tr({ th: "ตำแหน่งรถตอนนี้", en: "Where the shuttle is now" })}>
          <div className="shrink-0 overflow-hidden rounded-2xl border bg-map">
            <LiveShuttleMap stopLabel={tr({ th: "ป้ายของคุณ", en: "Your stop" })} />
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="inline-flex size-4 items-center justify-center rounded-[4px] bg-accent text-[9px] font-bold text-accent-foreground" aria-hidden="true">
              {SPONSOR.initial}
            </span>
            {tr({ th: "รถคันนี้สนับสนุนโดย", en: "This shuttle is sponsored by" })} {tr(SPONSOR.brand)}
          </p>
        </section>

        {/* การ์ดผู้สนับสนุน: อยู่ในเนื้อหา (ไม่ลอยทับ), ปิดได้ทันที, เสนอสิ่งที่ทำได้จริงระหว่างรอ
            ไม่แสดงตอนมีเรื่องด่วน เพราะตอนนั้นผู้ใช้ต้องการข้อมูลการเดินทางอย่างเดียว */}
        {!adHidden && !urgent && (
          <aside className="flex gap-3 rounded-2xl border bg-card p-3.5" aria-label={tr({ th: "ผู้สนับสนุน", en: "Sponsored" })}>
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-lg font-bold text-accent-foreground" aria-hidden="true">
              {SPONSOR.initial}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[11px] tracking-wide text-muted-foreground">
                {tr({ th: "ผู้สนับสนุน", en: "Sponsored" })} · {tr({ th: `ระหว่างรอ ${SHUTTLE.etaMinutes} นาที`, en: `While you wait ${SHUTTLE.etaMinutes} min` })}
              </span>
              <span className="text-[15px] font-semibold">
                {tr(SPONSOR.offer)} · {tr(SPONSOR.brand)}
              </span>
              <span className="text-[13px] text-muted-foreground">
                {tr(SPONSOR.where)} · {tr(SPONSOR.why)}
              </span>
              {saved ? (
                <span className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-medium text-ok">
                  <Check className="size-4" aria-hidden="true" />
                  {tr({ th: `เก็บแล้ว · ใช้ได้ถึง ${SPONSOR.validUntil}`, en: `Saved · valid until ${SPONSOR.validUntil}` })}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSaved(true);
                    onSaveCoupon();
                  }}
                  className="mt-1.5 self-start text-[13px] font-semibold text-brand hover:underline"
                >
                  {tr({ th: "เก็บคูปอง", en: "Save coupon" })}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setAdHidden(true)}
              aria-label={tr({ th: "ซ่อนผู้สนับสนุนนี้", en: "Hide this sponsor" })}
              className="-mt-1.5 -mr-1.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </aside>
        )}

        <ol className="relative flex flex-col pl-3" aria-label={tr({ th: "ป้ายรถรับส่ง", en: "Shuttle stops" })}>
          {/* เส้นแนวตั้งเชื่อมป้าย */}
          <span className="absolute top-3 bottom-3 left-[20px] w-1 rounded-full bg-accent" aria-hidden="true" />
          {SHUTTLE.stops.map((stop, i) => {
            const busHere = i === SHUTTLE.busAfterStop;
            const isMine = i === 1;
            return (
              <li key={stop.en} className="relative flex min-h-14 items-center gap-4">
                <span
                  className={cn(
                    "relative z-10 size-5 rounded-full border-4 bg-card",
                    isMine ? "border-primary" : i < SHUTTLE.busAfterStop + 1 ? "border-brand" : "border-input",
                  )}
                />
                <span className="flex flex-1 items-center justify-between">
                  <span className={cn("text-[15px]", isMine && "font-semibold")}>
                    {tr(stop)}
                    {isMine && <span className="ml-2 text-xs font-normal text-muted-foreground">{tr({ th: "ป้ายของคุณ", en: "Your stop" })}</span>}
                  </span>
                </span>
                {/* รถอยู่กึ่งกลางระหว่างป้ายนี้กับป้ายถัดไป:
                    top-full + เลื่อนขึ้นครึ่งตัว = จุดกึ่งกลางพอดีระหว่างสองป้าย (ไม่ทับวงกลมป้าย)
                    -left-1 (−4px) = ตรงกึ่งกลางวงกลมป้าย: ตำแหน่งนับจากในแถว (หลังระยะเว้น pl-3 แล้ว) วงกลมกว้าง 20 → กึ่งกลาง 10, ไอคอนกว้าง 28 → 10 − 14 = −4 */}
                {busHere && (
                  <span className="absolute top-full -left-1 z-20 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-background shadow-sm ring-4 ring-background">
                    <Bus className="size-4" aria-label={tr({ th: "ตำแหน่งรถตอนนี้", en: "Shuttle is here" })} />
                  </span>
                )}
              </li>
            );
          })}
        </ol>

        <p className="text-xs text-muted-foreground">
          {tr({ th: `รถออกทุก ${SHUTTLE.everyMinutes} นาที · 07:00–19:00`, en: `Every ${SHUTTLE.everyMinutes} min · 07:00–19:00` })}
        </p>
      </div>
    </div>
  );
}

// แผนที่สดแบบภาพจำลอง: ถนนในมหาวิทยาลัย, ป้ายของผู้ใช้, รถค่อย ๆ เคลื่อนเข้าหาป้าย
function LiveShuttleMap({ stopLabel }: { stopLabel: string }) {
  return (
    <svg viewBox="0 0 360 140" className="block aspect-[360/140] w-full" role="img" aria-label={stopLabel}>
      <rect width="360" height="140" fill="var(--map)" />
      {/* อาคาร (กล่องสีพื้น) และถนน */}
      <rect x="26" y="18" width="70" height="38" rx="6" fill="var(--card)" stroke="var(--border)" />
      <rect x="236" y="14" width="92" height="44" rx="6" fill="var(--accent)" stroke="var(--border)" />
      <rect x="150" y="96" width="64" height="30" rx="6" fill="var(--card)" stroke="var(--border)" />
      <path d="M0 78 H360" stroke="var(--map-road)" strokeWidth="16" />
      <path d="M200 0 V78" stroke="var(--map-road)" strokeWidth="10" />
      {/* เส้นทางที่รถกำลังวิ่ง (จุดไข่ปลาไปหาป้าย) */}
      <path d="M70 78 H262" stroke="var(--brand)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
      {/* ป้ายของผู้ใช้ */}
      <g>
        <circle cx="270" cy="78" r="9" fill="var(--primary)" stroke="var(--card)" strokeWidth="3" />
        <text x="270" y="108" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--foreground)" stroke="var(--map)" strokeWidth="3" paintOrder="stroke">
          {stopLabel}
        </text>
      </g>
      {/* รถรับส่ง + โลโก้สปอนเซอร์เล็ก ๆ บนตัวรถ */}
      <g className="animate-approach">
        <rect x="62" y="64" width="58" height="28" rx="9" fill="var(--brand)" />
        <rect x="68" y="70" width="16" height="16" rx="4" fill="var(--card)" />
        <text x="76" y="82" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--brand)">
          {SPONSOR.initial}
        </text>
        <path d="M92 72h20v12h-20z" fill="var(--card)" fillOpacity="0.35" />
      </g>
    </svg>
  );
}
