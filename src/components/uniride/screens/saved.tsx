"use client";

import { Bookmark, ChevronRight } from "lucide-react";
import { MIN, useLang } from "@/lib/i18n";
import type { Route } from "@/lib/trip";
import { useTrip } from "../trip-context";
import { ConfidencePill, ModeIcon } from "../parts";

export function SavedScreen({ routes, savedIds, onOpenRoute, onBrowse }: { routes: Route[]; savedIds: string[]; onOpenRoute: (id: string) => void; onBrowse: () => void }) {
  const { tr } = useLang();
  const { origin, destination } = useTrip();
  const saved = routes.filter((r) => savedIds.includes(r.id));

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-6">
      <div className="flex items-baseline justify-between pt-3 pb-5">
        <h1 className="text-2xl font-bold">{tr({ th: "เส้นทางโปรด", en: "Saved routes" })}</h1>
        <span className="tabular text-sm text-muted-foreground">
          {saved.length} {tr({ th: "เส้นทาง", en: saved.length === 1 ? "route" : "routes" })}
        </span>
      </div>

      {saved.length === 0 ? (
        // หน้าว่าง: บอกว่าจะเห็นอะไรที่นี่ และทำอย่างไรให้มีรายการแรก
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
          <Bookmark className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">{tr({ th: "ยังไม่มีเส้นทางโปรด", en: "No saved routes yet" })}</p>
          <p className="text-sm text-muted-foreground">
            {tr({ th: "กดไอคอนบุ๊กมาร์กในหน้ารายละเอียดเส้นทาง เพื่อเปิดดูได้เร็วในครั้งถัดไป", en: "Tap the bookmark on a route to find it faster next time" })}
          </p>
          <button type="button" onClick={onBrowse} className="mt-1 h-11 px-3 text-sm font-semibold text-brand hover:underline">
            {tr({ th: "ดูเส้นทางวันนี้", en: "See today's routes" })}
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {saved.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => onOpenRoute(r.id)} className="flex w-full flex-col gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/60">
                <span className="flex items-center gap-3">
                  <ModeIcon mode={r.modes[0]} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[15px] font-semibold">{tr(r.title)}</span>
                    <span className="truncate text-[13px] text-muted-foreground">
                      {tr(origin.name)} → {tr(destination.name)}
                    </span>
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                </span>
                <span className="flex items-center justify-between border-t pt-3">
                  <span className="tabular text-sm">
                    {tr({ th: "วันนี้", en: "Today" })}{" "}
                    <span className="font-semibold">
                      {r.minMinutes}–{r.maxMinutes} {tr(MIN)}
                    </span>
                  </span>
                  <ConfidencePill reliability={r.reliability} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
