"use client";

import { useState } from "react";
import { Moon, PhoneCall } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useLang } from "@/lib/i18n";
import { SAFETY_CONTACTS } from "@/lib/sample-data";
import { ScreenHeader } from "../parts";
import { Peep } from "../peep";

const PEEP_OF: Record<string, string> = { s1: "mom", s2: "prae" };

export function SafetyScreen({ sharing, onSharing, onSos, onBack }: { sharing: boolean; onSharing: (v: boolean) => void; onSos: () => void; onBack: () => void }) {
  const { tr } = useLang();
  // ปุ่ม SOS ต้องกดค้าง/ยืนยัน เพื่อกันกดโดนโดยไม่ตั้งใจ → ใช้การกดสองครั้งแบบเดียวกับปุ่มลบ
  const [armed, setArmed] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "โหมดปลอดภัย", en: "Safety mode" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-2 pb-6">
        <label htmlFor="share-loc" className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-card p-4">
          <span className="flex flex-1 flex-col gap-1">
            <span className="text-[15px] font-semibold">{tr({ th: "แชร์ตำแหน่งระหว่างเดินทาง", en: "Share location during trip" })}</span>
            <span className="text-[13px] leading-relaxed text-muted-foreground">
              {tr({ th: "หยุดแชร์อัตโนมัติเมื่อถึงที่หมาย", en: "Stops automatically when you arrive" })}
            </span>
          </span>
          <Switch id="share-loc" checked={sharing} onCheckedChange={onSharing} />
        </label>

        <section className="flex flex-col gap-3" aria-labelledby="contacts-heading">
          <h2 id="contacts-heading" className="text-base font-semibold">
            {tr({ th: "คนที่ไว้ใจ", en: "Trusted contacts" })}
          </h2>
          <ul className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
            {SAFETY_CONTACTS.map((c, i) => (
              <li key={c.id} className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? "border-t" : ""}`}>
                <Peep name={PEEP_OF[c.id]} size={40} />
                <span className="flex flex-1 flex-col">
                  <span className="text-[15px] font-medium">{tr(c.name)}</span>
                  <span className="text-xs text-muted-foreground">{tr(c.relation)}</span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {sharing ? tr({ th: "กำลังเห็นตำแหน่ง", en: "Can see you" }) : tr({ th: "ไม่ได้แชร์", en: "Not sharing" })}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex items-start gap-3 rounded-xl bg-accent px-3.5 py-3 text-accent-foreground">
          <Moon className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
          <span className="text-sm">
            {tr({
              th: "หลัง 20:00 แนะนำ BTS + ทางเดินที่มีไฟสว่างและมีคนพลุกพล่าน แทนทางลัดในซอย",
              en: "After 20:00 we suggest BTS plus well-lit, busy walkways instead of side-street shortcuts",
            })}
          </span>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              if (armed) {
                onSos();
                setArmed(false);
              } else {
                setArmed(true);
              }
            }}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-urgent text-base font-semibold text-white transition-opacity hover:opacity-90"
          >
            <PhoneCall className="size-5" aria-hidden="true" />
            {armed ? tr({ th: "กดอีกครั้งเพื่อโทร 191", en: "Tap again to call 191" }) : tr({ th: "ขอความช่วยเหลือฉุกเฉิน", en: "Emergency help" })}
          </button>
          {armed && (
            <button type="button" onClick={() => setArmed(false)} className="h-10 text-sm text-muted-foreground">
              {tr({ th: "ยกเลิก", en: "Cancel" })}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
