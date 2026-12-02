"use client";

import { Button } from "@/components/ui/button";
import { BAHT, useLang } from "@/lib/i18n";
import { CARPOOL } from "@/lib/sample-data";
import { ScreenHeader } from "../parts";
import { Peep } from "../peep";

// รูปแต่ละคน (สร้างไว้ใน public/peeps)
const PEEP_OF: Record<string, string> = { c1: "phum", c2: "mind", c3: "ton" };

export function CarpoolScreen({ requested, onRequest, onBack }: { requested: string | null; onRequest: (id: string) => void; onBack: () => void }) {
  const { tr } = useLang();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "หาเพื่อนร่วมทาง", en: "Carpool" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-2 pb-6">
        <p className="text-sm text-muted-foreground">
          {tr({ th: "นักศึกษา ม.ศรีปทุม ที่ออกจากแถวลาดพร้าวในช่วงเวลาใกล้กัน", en: "SPU students leaving from Lat Phrao around the same time" })}
        </p>

        <ul className="flex flex-col gap-3">
          {CARPOOL.map((m) => {
            const isRequested = requested === m.id;
            return (
              <li key={m.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
                <div className="flex items-center gap-3">
                  <Peep name={PEEP_OF[m.id]} size={48} />
                  <div className="flex flex-1 flex-col">
                    <span className="text-[15px] font-semibold">{tr(m.name)}</span>
                    <span className="text-[13px] text-muted-foreground">{tr(m.year)}</span>
                  </div>
                  <span className="tabular rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
                    {tr({ th: `ทางเดียวกัน ${m.overlap}%`, en: `${m.overlap}% same route` })}
                  </span>
                </div>
                <dl className="tabular grid grid-cols-3 gap-2 rounded-xl bg-muted px-3 py-2.5 text-center text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">{tr({ th: "ออก", en: "Leaves" })}</dt>
                    <dd className="font-semibold">{m.depart}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">{tr({ th: "ที่ว่าง", en: "Seats" })}</dt>
                    <dd className="font-semibold">{m.seats}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">{tr({ th: "ต่อคน", en: "Per person" })}</dt>
                    <dd className="font-semibold">
                      {m.share} {tr(BAHT)}
                    </dd>
                  </div>
                </dl>
                <Button
                  variant={isRequested ? "outline" : "default"}
                  onClick={() => onRequest(m.id)}
                  disabled={requested !== null && !isRequested}
                  className="h-11 rounded-xl"
                >
                  {isRequested ? tr({ th: "ส่งคำขอแล้ว · ยกเลิก", en: "Requested · Cancel" }) : tr({ th: "ขอร่วมทาง", en: "Ask to ride" })}
                </Button>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted-foreground">
          {tr({ th: "เห็นแค่ชื่อเล่นและคณะ จนกว่าทั้งสองฝ่ายจะตกลงร่วมทาง", en: "Only nickname and faculty are shown until both sides agree" })}
        </p>
      </div>
    </div>
  );
}
