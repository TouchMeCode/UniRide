"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLang, type Text } from "@/lib/i18n";
import { UNIVERSITIES } from "@/lib/sample-data";
import { TRIP, toClock, type Route } from "@/lib/trip";
import { PhoneSheet, SoonTag, closeSheet } from "./parts";

// เฟส 2: ส่ง ETA ให้เพื่อนหรือกลุ่มแชตด้วยการกดครั้งเดียว
export function ShareEtaSheet({ route, leave, onClose, onShared }: { route: Route; leave: number; onClose: () => void; onShared: (msg: Text) => void }) {
  const { tr } = useLang();
  const [copied, setCopied] = useState(false);
  const message = tr({
    th: `กำลังไป ${TRIP.toShort.th} ด้วย ${route.title.th} ถึงประมาณ ${toClock(leave + route.minMinutes)}–${toClock(leave + route.maxMinutes)} (ส่งจาก UniRide)`,
    en: `On my way to ${TRIP.toShort.en} by ${route.title.en}, arriving around ${toClock(leave + route.minMinutes)}–${toClock(leave + route.maxMinutes)} (via UniRide)`,
  });

  async function copy() {
    // บางเบราว์เซอร์/แอปไม่ยอมให้เขียน clipboard → จับ error แล้วบอกผู้ใช้ ไม่ปล่อยเงียบ
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      onShared({ th: "คัดลอกข้อความแล้ว", en: "Message copied" });
    } catch {
      onShared({ th: "คัดลอกไม่ได้ ลองกดค้างที่ข้อความเพื่อคัดลอกเอง", en: "Couldn't copy — press and hold the text to copy it" });
    }
  }

  return (
    <PhoneSheet title={tr({ th: "ส่ง ETA ให้เพื่อน", en: "Share your ETA" })} onClose={onClose}>
      <div className="flex flex-col gap-4 pb-2">
        <p className="rounded-2xl bg-muted p-4 text-[15px] leading-relaxed select-all">{message}</p>
        <div className="grid grid-cols-2 gap-2">
          <Button asChild className="h-12 gap-2 rounded-xl">
            <a href={`https://line.me/R/share?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" aria-hidden="true" />
              {tr({ th: "ส่งทาง LINE", en: "Send via LINE" })}
            </a>
          </Button>
          <Button variant="outline" onClick={copy} className="h-12 gap-2 rounded-xl bg-card">
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {copied ? tr({ th: "คัดลอกแล้ว", en: "Copied" }) : tr({ th: "คัดลอก", en: "Copy" })}
          </Button>
        </div>
      </div>
    </PhoneSheet>
  );
}

// เฟส 4: เปิดตัวทีละมหาวิทยาลัย → แห่งที่ยังไม่เปิดเลือกไม่ได้ แต่เห็นว่ากำลังจะมา
export function CitySheet({ onClose }: { onClose: () => void }) {
  const { tr } = useLang();
  return (
    <PhoneSheet title={tr({ th: "เลือกมหาวิทยาลัย", en: "Choose university" })} onClose={onClose}>
      <ul className="flex flex-col gap-2 pb-2">
        {UNIVERSITIES.map((u) => (
          <li key={u.id}>
            <button
              type="button"
              disabled={!u.live}
              onClick={() => closeSheet(onClose)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left",
                u.live ? "border-brand bg-accent" : "bg-card opacity-60",
              )}
            >
              <span className="flex flex-1 flex-col">
                <span className="text-[15px] font-medium">{tr(u.name)}</span>
                <span className="text-xs text-muted-foreground">{tr(u.city)}</span>
              </span>
              {u.live ? <Check className="size-5 text-brand" aria-label={tr({ th: "เลือกอยู่", en: "Selected" })} /> : <SoonTag>{tr({ th: "เร็ว ๆ นี้", en: "Soon" })}</SoonTag>}
            </button>
          </li>
        ))}
      </ul>
    </PhoneSheet>
  );
}
