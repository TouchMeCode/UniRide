"use client";

import { Bus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { SHUTTLE } from "@/lib/sample-data";
import { ScreenHeader } from "../parts";

// รถรับส่งในมหาวิทยาลัย: เส้นป้ายแนวตั้ง อ่านง่ายกว่าแผนที่บนจอเล็ก
export function ShuttleScreen({ onBack }: { onBack: () => void }) {
  const { tr } = useLang();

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

        <ol className="relative flex flex-col pl-3" aria-label={tr({ th: "ป้ายรถรับส่ง", en: "Shuttle stops" })}>
          {/* เส้นแนวตั้งเชื่อมป้าย */}
          <span className="absolute top-3 bottom-3 left-[21px] w-1 rounded-full bg-accent" aria-hidden="true" />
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
                {/* รถอยู่ระหว่างป้ายนี้กับป้ายถัดไป */}
                {busHere && (
                  <span className="absolute top-[calc(100%-6px)] left-0 z-20 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-background shadow-md">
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
