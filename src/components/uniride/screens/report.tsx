"use client";

import { useState } from "react";
import { LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { REPORT_LABEL, type ReportType } from "@/lib/sample-data";
import { ScreenHeader } from "../parts";
import { REPORT_ICON } from "./inbox";

const TYPES: ReportType[] = ["accident", "flood", "crowded", "breakdown"];

// รายงานได้ใน 2 การกด: เลือกประเภท → ส่ง (ตำแหน่งใส่ให้อัตโนมัติ, รายละเอียดไม่บังคับ)
export function ReportScreen({ onSubmit, onBack }: { onSubmit: (type: ReportType, note: string) => void; onBack: () => void }) {
  const { tr } = useLang();
  const [type, setType] = useState<ReportType | null>(null);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "รายงานสภาพจราจร", en: "Report a problem" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold">{tr({ th: "เกิดอะไรขึ้น?", en: "What's happening?" })}</h2>
          <p className="text-sm text-muted-foreground">{tr({ th: "เลือกหนึ่งข้อ", en: "Choose one" })}</p>
        </div>

        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={tr({ th: "ประเภทเหตุ", en: "Problem type" })}>
          {TYPES.map((t) => {
            const Icon = REPORT_ICON[t];
            const selected = type === t;
            return (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setType(t)}
                className={cn(
                  "flex h-32 flex-col items-center justify-center gap-3 rounded-2xl border bg-card transition-colors",
                  selected ? "border-brand ring-1 ring-brand" : "hover:bg-muted/60",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-12 items-center justify-center rounded-full transition-colors",
                    selected ? "bg-brand text-background" : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className={cn("text-sm", selected ? "font-semibold" : "text-muted-foreground")}>{tr(REPORT_LABEL[t])}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-muted px-3.5 py-3 text-sm">
          <LocateFixed className="size-4 text-brand" aria-hidden="true" />
          {tr({ th: "ใกล้ BTS ห้าแยกลาดพร้าว (ตำแหน่งปัจจุบัน)", en: "Near Ha Yaek Lat Phrao BTS (current location)" })}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="report-note">
            {tr({ th: "รายละเอียดเพิ่มเติม", en: "Details" })} <span className="font-normal text-muted-foreground">({tr({ th: "ไม่บังคับ", en: "optional" })})</span>
          </Label>
          <textarea
            id="report-note"
            value={note}
            maxLength={140}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="rounded-xl border border-input bg-card px-3.5 py-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
      </div>

      <div className="shrink-0 border-t bg-card px-4 pt-3 pb-safe">
        <Button onClick={() => type && onSubmit(type, note)} disabled={!type} className="h-12 w-full rounded-xl text-base">
          {tr({ th: "ส่งรายงาน", en: "Send report" })}
        </Button>
      </div>
    </div>
  );
}
