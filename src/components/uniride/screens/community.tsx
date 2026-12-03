"use client";

import { Bus, ChevronRight, Leaf, Megaphone, ParkingSquare, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { useLang, type Text } from "@/lib/i18n";
import { GREEN, SHUTTLE } from "@/lib/sample-data";
import type { ScreenId } from "../flow";
import { IconBadge } from "../parts";

// แท็บชุมชน (เฟส 3): รวมทุกอย่างที่ "ทำร่วมกับคนอื่น" ไว้ที่เดียว
// แต่ละการ์ดโชว์ตัวเลขสดหนึ่งค่า ผู้ใช้เห็นประโยชน์ก่อนกดเข้าไป
export function CommunityScreen({ onOpen, joinedCarpool }: { onOpen: (id: ScreenId) => void; joinedCarpool: boolean }) {
  const { tr } = useLang();

  const tiles: { id: ScreenId; icon: LucideIcon; title: Text; stat: Text }[] = [
    {
      id: "carpool",
      icon: Users,
      title: { th: "หาเพื่อนร่วมทาง", en: "Find a carpool" },
      stat: joinedCarpool ? { th: "ขอร่วมทางแล้ว 1 คัน", en: "1 request sent" } : { th: "3 คนไปทางเดียวกัน", en: "3 going your way" },
    },
    {
      id: "shuttle",
      icon: Bus,
      title: { th: "รถรับส่ง ม.", en: "Campus shuttle" },
      stat: { th: `มาถึงใน ${SHUTTLE.etaMinutes} นาที`, en: `Arrives in ${SHUTTLE.etaMinutes} min` },
    },
    {
      id: "green",
      icon: Leaf,
      title: { th: "แต้มสีเขียว", en: "Green points" },
      stat: { th: `${GREEN.points.toLocaleString()} แต้ม`, en: `${GREEN.points.toLocaleString()} pts` },
    },
    {
      id: "parking",
      icon: ParkingSquare,
      title: { th: "ที่จอดรถ", en: "Parking" },
      stat: { th: "อาคาร A ว่าง 62 ช่อง", en: "Car Park A: 62 free" },
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-6">
      <h1 className="pt-3 text-2xl font-bold">{tr({ th: "ชุมชน", en: "Community" })}</h1>

      <div className="grid grid-cols-2 gap-3">
        {tiles.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onOpen(t.id)}
            className="flex flex-col items-start gap-3 rounded-2xl border bg-card p-4 text-left transition-colors hover:bg-muted/60"
          >
            <IconBadge icon={t.icon} />
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-semibold">{tr(t.title)}</span>
              <span className="tabular text-[13px] text-muted-foreground">{tr(t.stat)}</span>
            </span>
          </button>
        ))}
      </div>

      <ul className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
        <li>
          <button type="button" onClick={() => onOpen("report")} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-muted/60">
            <IconBadge icon={Megaphone} className="size-9" />
            <span className="flex flex-1 flex-col">
              <span className="text-[15px] font-medium">{tr({ th: "รายงานสภาพจราจร", en: "Report traffic" })}</span>
              <span className="text-xs text-muted-foreground">{tr({ th: "อุบัติเหตุ น้ำท่วม สถานีแออัด", en: "Accidents, flooding, crowded stations" })}</span>
            </span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
          </button>
        </li>
        <li className="border-t">
          <button type="button" onClick={() => onOpen("safety")} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-muted/60">
            <IconBadge icon={ShieldCheck} className="size-9" />
            <span className="flex flex-1 flex-col">
              <span className="text-[15px] font-medium">{tr({ th: "โหมดปลอดภัย", en: "Safety mode" })}</span>
              <span className="text-xs text-muted-foreground">{tr({ th: "แชร์ตำแหน่งตอนกลับดึก", en: "Share your location on late trips" })}</span>
            </span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </div>
  );
}
