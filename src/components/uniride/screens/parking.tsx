"use client";

import { Bike, Car, Motorbike, Umbrella, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang, type Text } from "@/lib/i18n";
import { PARKING } from "@/lib/sample-data";
import { IconBadge, ScreenHeader } from "../parts";

// ไอคอนตามชนิดที่จอด: ใช้ตารางแทน if ซ้อน เพิ่มชนิดใหม่แล้ว TypeScript บังคับให้ใส่ไอคอนด้วย
const KIND_ICON: Record<(typeof PARKING)[number]["kind"], LucideIcon> = { car: Car, motorbike: Motorbike, bike: Bike };

// ระดับที่ว่าง: บอกด้วย "คำ + สี + ความยาวแถบ" ไม่ใช้สีอย่างเดียว
function level(free: number, total: number): { word: Text; tone: "ok" | "warn" | "urgent" } {
  const ratio = free / total;
  if (ratio >= 0.15) return { word: { th: "ว่างเยอะ", en: "Plenty" }, tone: "ok" };
  if (ratio >= 0.07) return { word: { th: "ใกล้เต็ม", en: "Filling up" }, tone: "warn" };
  return { word: { th: "เกือบเต็ม", en: "Almost full" }, tone: "urgent" };
}

export function ParkingScreen({ onBack }: { onBack: () => void }) {
  const { tr } = useLang();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "ที่จอดรถ มอเตอร์ไซค์ จักรยาน", en: "Parking" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-2 pb-6">
        <p className="tabular text-xs text-muted-foreground">{tr({ th: "อัปเดต 07:50", en: "Updated 07:50" })}</p>
        <ul className="flex flex-col gap-3">
          {PARKING.map((p) => {
            const l = level(p.free, p.total);
            return (
              <li key={p.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
                <div className="flex items-center gap-3">
                  <IconBadge icon={KIND_ICON[p.kind]} />
                  <span className="flex flex-1 flex-col">
                    <span className="text-[15px] font-semibold">{tr(p.name)}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {p.covered && <Umbrella className="size-3.5" aria-hidden="true" />}
                      {p.covered ? tr({ th: "มีหลังคา", en: "Covered" }) : tr({ th: "ไม่มีหลังคา", en: "Open-air" })}
                    </span>
                  </span>
                  <span className="flex flex-col items-end">
                    <span className="tabular text-xl font-bold">{p.free}</span>
                    <span className="tabular text-xs text-muted-foreground">/ {p.total}</span>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className={cn("block h-full rounded-full", l.tone === "ok" && "bg-brand", l.tone === "warn" && "bg-warn", l.tone === "urgent" && "bg-urgent")}
                      style={{ width: `${(p.free / p.total) * 100}%` }}
                    />
                  </span>
                  <span className={cn("text-xs font-medium", l.tone === "ok" && "text-ok", l.tone === "warn" && "text-warn", l.tone === "urgent" && "text-urgent")}>
                    {tr(l.word)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
