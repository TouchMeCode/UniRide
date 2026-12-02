"use client";

import { ChartNoAxesColumn, LocateFixed, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useLang } from "@/lib/i18n";
import { IconBadge } from "../parts";

export type Consent = { location: boolean; analytics: boolean };

// เฟส 4: ขออนุญาตตาม PDPA / GDPR
// หลักการ: บอกว่าเอาไปใช้ทำอะไร, แยกข้อที่จำเป็นกับข้อที่ไม่บังคับ, ข้อที่ไม่บังคับเริ่มต้นเป็น "ปิด"
export function ConsentScreen({ consent, onChange, onDone }: { consent: Consent; onChange: (c: Consent) => void; onDone: () => void }) {
  const { tr } = useLang();

  return (
    <div className="pb-safe flex min-h-0 flex-1 flex-col px-6">
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pt-8">
        <IconBadge icon={ShieldCheck} className="size-14 [&_svg]:size-7" />
        <div className="flex flex-col gap-2">
          <h1 className="text-[26px] leading-tight font-bold">{tr({ th: "ข้อมูลของคุณ เป็นของคุณ", en: "Your data stays yours" })}</h1>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            {tr({
              th: "เราใช้ข้อมูลเท่าที่จำเป็นต่อการคำนวณเวลาเดินทาง และไม่ขายข้อมูลรายบุคคลให้ใคร",
              en: "We only use what's needed to time your trip, and never sell personal data.",
            })}
          </p>
        </div>

        <ul className="flex flex-col gap-3">
          <li>
            <label htmlFor="consent-location" className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-card p-4">
              <IconBadge icon={LocateFixed} />
              <span className="flex flex-1 flex-col gap-1">
                <span className="flex items-center gap-2 text-[15px] font-semibold">
                  {tr({ th: "ตำแหน่งขณะใช้งานแอป", en: "Location while using the app" })}
                  <span className="rounded bg-muted px-1.5 py-px text-[11px] font-medium text-muted-foreground">{tr({ th: "จำเป็น", en: "Required" })}</span>
                </span>
                <span className="text-[13px] leading-relaxed text-muted-foreground">
                  {tr({ th: "ใช้หาต้นทางและเวลาเดินทาง ไม่ติดตามเบื้องหลัง", en: "To find your start point and trip time. No background tracking." })}
                </span>
              </span>
              <Switch id="consent-location" checked={consent.location} onCheckedChange={(v) => onChange({ ...consent, location: v })} />
            </label>
          </li>
          <li>
            <label htmlFor="consent-analytics" className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-card p-4">
              <IconBadge icon={ChartNoAxesColumn} />
              <span className="flex flex-1 flex-col gap-1">
                <span className="flex items-center gap-2 text-[15px] font-semibold">
                  {tr({ th: "ช่วยปรับปรุงเวลาทำนาย", en: "Help improve predictions" })}
                  <span className="rounded bg-muted px-1.5 py-px text-[11px] font-medium text-muted-foreground">{tr({ th: "ไม่บังคับ", en: "Optional" })}</span>
                </span>
                <span className="text-[13px] leading-relaxed text-muted-foreground">
                  {tr({ th: "ส่งเวลาเดินทางจริงแบบไม่ระบุตัวตน ปิดได้ทุกเมื่อในตั้งค่า", en: "Share actual trip times anonymously. Turn off anytime in Settings." })}
                </span>
              </span>
              <Switch id="consent-analytics" checked={consent.analytics} onCheckedChange={(v) => onChange({ ...consent, analytics: v })} />
            </label>
          </li>
        </ul>
      </div>

      <div className="flex flex-col gap-2 pt-4">
        {/* ปุ่มกดได้เมื่อเปิดข้อที่จำเป็นแล้วเท่านั้น และบอกเหตุผลใต้ปุ่ม ไม่ปล่อยให้งงว่าทำไมกดไม่ได้ */}
        <Button onClick={onDone} disabled={!consent.location} className="h-12 w-full rounded-xl text-base">
          {tr({ th: "ยอมรับและไปต่อ", en: "Accept and continue" })}
        </Button>
        {!consent.location && (
          <p className="text-center text-xs text-muted-foreground">
            {tr({ th: "ต้องเปิดตำแหน่งก่อน แอปจึงคำนวณเวลาเดินทางได้", en: "Location is needed to calculate your trip" })}
          </p>
        )}
      </div>
    </div>
  );
}
