"use client";

import { useState } from "react";
import { Check, Copy, LocateFixed, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang, type Text } from "@/lib/i18n";
import { toClock, type Route } from "@/lib/trip";
import { useTrip } from "./trip-context";
import { PhoneSheet } from "./parts";

// เฟส 2: ส่ง ETA ให้เพื่อนหรือกลุ่มแชตด้วยการกดครั้งเดียว
export function ShareEtaSheet({ route, leave, onClose, onShared }: { route: Route; leave: number; onClose: () => void; onShared: (msg: Text) => void }) {
  const { tr } = useLang();
  const { destination } = useTrip();
  const [copied, setCopied] = useState(false);
  const message = tr({
    th: `กำลังไป ${destination.name.th} ด้วย ${route.title.th} ถึงประมาณ ${toClock(leave + route.minMinutes)}–${toClock(leave + route.maxMinutes)} (ส่งจาก UniRide)`,
    en: `On my way to ${destination.name.en} by ${route.title.en}, arriving around ${toClock(leave + route.minMinutes)}–${toClock(leave + route.maxMinutes)} (via UniRide)`,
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

// ขออนุญาตตำแหน่งตอนเปิดแอป: อธิบายในแอปก่อนว่าใช้ทำอะไร แล้วค่อยให้เบราว์เซอร์ถามจริง
// (ถ้าเด้งหน้าต่างของเบราว์เซอร์ทันทีโดยไม่บอกเหตุผล คนมักกดปฏิเสธ และขอซ้ำไม่ได้อีก)
export function LocationSheet({
  locating,
  onAllow,
  onChoose,
  onClose,
}: {
  locating: boolean;
  onAllow: () => void;
  onChoose: () => void;
  onClose: () => void;
}) {
  const { tr } = useLang();
  return (
    <PhoneSheet title={tr({ th: "เริ่มจากตำแหน่งของคุณ?", en: "Start from where you are?" })} onClose={onClose}>
      <div className="flex flex-col gap-4 pb-2">
        <div className="flex items-start gap-3 rounded-2xl bg-muted p-4">
          <LocateFixed className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
          <p className="text-[15px] leading-relaxed">
            {tr({
              th: "ใช้ตำแหน่งปัจจุบันเป็นจุดเริ่ม แอปจะคำนวณเวลาออกจากที่ที่คุณอยู่จริง ใช้เฉพาะตอนเปิดแอป ไม่ติดตามเบื้องหลัง",
              en: "Use your current location as the start point. We only read it while the app is open — no background tracking.",
            })}
          </p>
        </div>
        <Button onClick={onAllow} disabled={locating} className="h-12 rounded-xl text-base">
          {locating ? tr({ th: "กำลังหาตำแหน่ง…", en: "Finding you…" }) : tr({ th: "อนุญาตตำแหน่ง", en: "Allow location" })}
        </Button>
        <Button variant="outline" onClick={onChoose} className="h-12 rounded-xl bg-card text-base">
          {tr({ th: "เลือกจุดเริ่มเอง", en: "Choose a start point" })}
        </Button>
      </div>
    </PhoneSheet>
  );
}
