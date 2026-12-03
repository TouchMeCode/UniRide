"use client";

import { Leaf, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { GREEN } from "@/lib/sample-data";
import { ScreenHeader } from "../parts";

// แต้มเดินทางสีเขียว (เฟส 3) + เชื่อมไอเดียธุรกิจ 2 (ร้านค้า) และ 6 (ESG)
export function GreenScreen({ points, redeemed, onRedeem, onBack }: { points: number; redeemed: string[]; onRedeem: (id: string, cost: number) => void; onBack: () => void }) {
  const { tr } = useLang();
  const progress = Math.min(100, (points / GREEN.nextRewardAt) * 100);
  const maxKg = Math.max(...GREEN.faculties.map((f) => f.kg));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "แต้มเดินทางสีเขียว", en: "Green points" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-2 pb-6">
        <div className="flex flex-col gap-4 rounded-2xl bg-hero p-5 text-hero-foreground">
          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              <span className="text-sm text-white/70">{tr({ th: "แต้มของฉัน", en: "My points" })}</span>
              <span className="tabular text-4xl font-bold">{points.toLocaleString()}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="flex items-center gap-1 text-sm text-white/70">
                <Leaf className="size-3.5" aria-hidden="true" />
                CO₂ {tr({ th: "ที่ลดได้เดือนนี้", en: "saved this month" })}
              </span>
              <span className="tabular text-xl font-semibold">{GREEN.co2MonthKg} kg</span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-signal" style={{ width: `${progress}%` }} />
            </div>
            <span className="tabular text-xs text-white/70">
              {tr({ th: `อีก ${Math.max(0, GREEN.nextRewardAt - points)} แต้มถึงรางวัลถัดไป`, en: `${Math.max(0, GREEN.nextRewardAt - points)} pts to next reward` })}
            </span>
          </div>
        </div>

        <section className="flex flex-col gap-3" aria-labelledby="rewards-heading">
          <h2 id="rewards-heading" className="text-base font-semibold">
            {tr({ th: "แลกส่วนลดร้านรอบมหาวิทยาลัย", en: "Rewards near campus" })}
          </h2>
          <ul className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
            {GREEN.rewards.map((r, i) => {
              const done = redeemed.includes(r.id);
              const affordable = points >= r.cost;
              return (
                <li key={r.id} className={cn("flex items-center gap-3 px-4 py-3", i > 0 && "border-t")}>
                  <span className="flex flex-1 flex-col">
                    <span className="text-[15px] font-medium">{tr(r.reward)}</span>
                    <span className="text-[13px] text-muted-foreground">{tr(r.shop)}</span>
                  </span>
                  <Button
                    variant={done ? "outline" : "default"}
                    disabled={done || !affordable}
                    onClick={() => onRedeem(r.id, r.cost)}
                    className="tabular h-9 rounded-full px-3 text-xs"
                  >
                    {done ? tr({ th: "แลกแล้ว", en: "Redeemed" }) : `${r.cost} ${tr({ th: "แต้ม", en: "pts" })}`}
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="flex flex-col gap-3 rounded-xl border bg-card p-4" aria-labelledby="faculty-heading">
          <h2 id="faculty-heading" className="flex items-center gap-2 text-sm font-semibold">
            <Trophy className="size-4 text-brand" aria-hidden="true" />
            {tr({ th: "อันดับคณะ (CO₂ ที่ลดได้)", en: "Faculty ranking (CO₂ saved)" })}
          </h2>
          <ol className="flex flex-col gap-2.5">
            {GREEN.faculties.map((f, i) => (
              <li key={f.name.en} className="flex flex-col gap-1">
                <span className="flex justify-between text-[13px]">
                  <span>
                    {i + 1}. {tr(f.name)}
                  </span>
                  <span className="tabular text-muted-foreground">{f.kg} kg</span>
                </span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span className={cn("block h-full rounded-full", i === 0 ? "bg-brand" : "bg-brand/50")} style={{ width: `${(f.kg / maxKg) * 100}%` }} />
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
