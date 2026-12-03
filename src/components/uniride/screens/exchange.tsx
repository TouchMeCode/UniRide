"use client";

import { BookOpen, PhoneCall, Ticket } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { PLACES } from "@/lib/places";
import { EXCHANGE_GUIDE } from "@/lib/sample-data";
import { IconBadge, ScreenHeader } from "../parts";

const ICONS = [Ticket, BookOpen, PhoneCall];

// เฟส 4: โหมดนักศึกษาแลกเปลี่ยน + ชั้นข้อมูลเมืองที่สลับได้
export function ExchangeScreen({ onBack }: { onBack: () => void }) {
  const { tr } = useLang();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "นักศึกษาแลกเปลี่ยน", en: "Exchange students" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-2 pb-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold">{tr({ th: "เดินทางในกรุงเทพฯ ครั้งแรก", en: "Getting around Bangkok" })}</h2>
          <p className="text-sm text-muted-foreground">
            {tr({ th: "สกุลเงิน: บาท (THB) · หน่วย: กิโลเมตร", en: "Currency: Thai baht (THB) · Units: kilometres" })}
          </p>
        </div>

        <ul className="flex flex-col gap-3">
          {EXCHANGE_GUIDE.map((g, i) => (
            <li key={g.id} className="flex gap-3 rounded-2xl border bg-card p-4">
              <IconBadge icon={ICONS[i] ?? BookOpen} />
              <span className="flex flex-col gap-1">
                <span className="text-[15px] font-semibold">{tr(g.title)}</span>
                <span className="text-[13px] leading-relaxed text-muted-foreground">{tr(g.body)}</span>
              </span>
            </li>
          ))}
        </ul>

        <section className="flex flex-col gap-3" aria-labelledby="cities-heading">
          <h2 id="cities-heading" className="text-base font-semibold">
            {tr({ th: "มหาวิทยาลัยที่รองรับ", en: "Supported universities" })}
          </h2>
          <ul className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
            {PLACES.filter((p) => p.kind === "university").map((u, i) => (
              <li key={u.id} className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? "border-t" : ""}`}>
                <span className="flex flex-1 flex-col">
                  <span className="text-sm font-medium">{tr(u.name)}</span>
                  <span className="text-xs text-muted-foreground">{u.city === "cnx" ? tr({ th: "เชียงใหม่", en: "Chiang Mai" }) : tr({ th: "กรุงเทพฯ", en: "Bangkok" })}</span>
                </span>
                <span className="rounded bg-accent px-1.5 py-px text-[11px] font-medium text-accent-foreground">{tr({ th: "พร้อมใช้", en: "Available" })}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
