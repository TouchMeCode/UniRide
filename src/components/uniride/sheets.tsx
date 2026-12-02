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

// นโยบายความเป็นส่วนตัว (ฉบับตัวอย่างสำหรับต้นแบบ เขียนตามหัวข้อที่ PDPA กำหนดให้ต้องแจ้ง)
// เปิดเป็นแผ่นเลื่อนขึ้น ไม่ใช่หน้าใหม่ → ข้อมูลที่กรอกในฟอร์มสมัครไม่หาย
const POLICY: { title: Text; body: Text }[] = [
  {
    title: { th: "ข้อมูลที่เราเก็บ", en: "What we collect" },
    body: {
      th: "ชื่อที่แสดง อีเมลหรือเบอร์โทร มหาวิทยาลัย ตารางเรียน และตำแหน่งขณะใช้แอป (เฉพาะเมื่อคุณอนุญาต)",
      en: "Display name, email or phone, university, class schedule, and location while the app is open (only if you allow it)",
    },
  },
  {
    title: { th: "เราใช้ข้อมูลทำอะไร", en: "How we use it" },
    body: {
      th: "คำนวณเวลาออกเดินทาง ส่งแจ้งเตือน และปรับปรุงความแม่นยำของเวลาที่ทำนาย",
      en: "To calculate leave times, send reminders and improve prediction accuracy",
    },
  },
  {
    title: { th: "สิ่งที่เราไม่ทำ", en: "What we never do" },
    body: {
      th: "ไม่ขายข้อมูลรายบุคคล ไม่ติดตามตำแหน่งเบื้องหลัง และไม่แชร์ให้ใครโดยไม่ได้รับความยินยอม",
      en: "We never sell personal data, track you in the background, or share it without consent",
    },
  },
  {
    title: { th: "ข้อมูลที่ไม่ระบุตัวตน", en: "Anonymous data" },
    body: {
      th: "ถ้าคุณยินยอม เราจะใช้เวลาเดินทางแบบไม่ระบุตัวตนเพื่อทำรายงานรวมให้มหาวิทยาลัยหรือหน่วยงานเมือง",
      en: "With your consent, anonymous travel times feed aggregate reports for universities or city agencies",
    },
  },
  {
    title: { th: "สิทธิ์ของคุณ", en: "Your rights" },
    body: {
      th: "ขอดู แก้ไข หรือลบข้อมูล และถอนความยินยอมได้ทุกเมื่อ ที่เมนู ตั้งค่า → ความเป็นส่วนตัว",
      en: "View, correct or delete your data and withdraw consent anytime in Settings → Privacy",
    },
  },
  {
    title: { th: "ระยะเวลาเก็บ", en: "How long we keep it" },
    body: {
      th: "เก็บประวัติการเดินทาง 12 เดือน แล้วลบอัตโนมัติ หรือลบทันทีเมื่อคุณลบบัญชี",
      en: "Trip history is kept for 12 months then deleted, or right away when you delete your account",
    },
  },
];

export function PrivacyPolicySheet({ onClose }: { onClose: () => void }) {
  const { tr } = useLang();
  return (
    <PhoneSheet title={tr({ th: "นโยบายความเป็นส่วนตัว", en: "Privacy policy" })} onClose={onClose}>
      <div className="flex flex-col gap-4 pb-2">
        <p className="rounded-lg bg-warn-soft px-3 py-2 text-xs text-warn">
          {tr({ th: "ฉบับตัวอย่างสำหรับต้นแบบ ไม่ใช่เอกสารทางกฎหมาย", en: "Sample for the prototype — not a legal document" })}
        </p>
        {POLICY.map((item) => (
          <section key={item.title.en} className="flex flex-col gap-1">
            <h3 className="text-[15px] font-semibold">{tr(item.title)}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{tr(item.body)}</p>
          </section>
        ))}
      </div>
    </PhoneSheet>
  );
}
