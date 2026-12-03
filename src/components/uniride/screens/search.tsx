"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Building2, GraduationCap, House, LocateFixed, MapPin, Search, TrainFront, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang, type Text } from "@/lib/i18n";
import { CURRENT_LOCATION_ID, searchPlaces, type PlaceKind } from "@/lib/places";
import { ScreenHeader } from "../parts";
import { useTrip } from "../trip-context";

export type SearchTarget = "from" | "to";

const KIND: Record<PlaceKind, { icon: LucideIcon; label: Text }> = {
  university: { icon: GraduationCap, label: { th: "มหาวิทยาลัย", en: "Universities" } },
  dorm: { icon: House, label: { th: "หอพัก", en: "Dorms" } },
  station: { icon: TrainFront, label: { th: "สถานี", en: "Stations" } },
  landmark: { icon: Building2, label: { th: "สถานที่", en: "Places" } },
};
const KIND_ORDER: PlaceKind[] = ["university", "dorm", "station", "landmark"];

export function SearchScreen({
  target,
  onTarget,
  onPick,
  onSwap,
  onUseCurrent,
  locating,
  onBack,
}: {
  target: SearchTarget;
  onTarget: (t: SearchTarget) => void;
  onPick: (target: SearchTarget, placeId: string) => void;
  onSwap: () => void;
  onUseCurrent: () => void;
  locating: boolean;
  onBack: () => void;
}) {
  const { tr } = useLang();
  const { origin, destination } = useTrip();
  const [query, setQuery] = useState("");

  // กรองใหม่เฉพาะตอนพิมพ์ (useMemo) แล้วจัดกลุ่มตามประเภท อ่านง่ายกว่ารายการยาวเรียงเดียว
  const groups = useMemo(() => {
    const found = searchPlaces(query);
    return KIND_ORDER.map((kind) => ({ kind, places: found.filter((p) => p.kind === kind) })).filter((g) => g.places.length > 0);
  }, [query]);

  const field = (t: SearchTarget, icon: LucideIcon, value: string, label: Text) => {
    const Icon = icon;
    const active = target === t;
    return (
      <button
        type="button"
        onClick={() => onTarget(t)}
        aria-pressed={active}
        className={cn(
          "flex h-12 w-full items-center gap-3 rounded-xl border px-3.5 text-left transition-colors",
          active ? "border-brand bg-card ring-1 ring-brand" : "bg-card hover:bg-muted/60",
        )}
      >
        <Icon className={cn("size-4.5 shrink-0", t === "to" ? "text-brand" : "text-muted-foreground")} aria-hidden="true" />
        <span className="flex min-w-0 flex-col">
          <span className="text-[11px] text-muted-foreground">{tr(label)}</span>
          <span className="truncate text-sm font-medium">{value}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={tr({ th: "วางแผนการเดินทาง", en: "Plan a trip" })} onBack={onBack} />
      <div className="flex flex-col gap-3 px-4 pb-3">
        <div className="relative flex flex-col gap-2 pr-12">
          {field("from", MapPin, tr(origin.name), { th: "จุดเริ่ม", en: "From" })}
          {field("to", GraduationCap, tr(destination.name), { th: "ปลายทาง", en: "To" })}
          <button
            type="button"
            onClick={onSwap}
            aria-label={tr({ th: "สลับจุดเริ่มกับปลายทาง", en: "Swap start and destination" })}
            className="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border bg-card hover:bg-muted"
          >
            <ArrowUpDown className="size-4.5" />
          </button>
        </div>

        <label htmlFor="place-search" className="relative block">
          <span className="sr-only">{tr({ th: "ค้นหาสถานที่", en: "Search places" })}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="place-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={target === "from" ? tr({ th: "ค้นหาจุดเริ่ม", en: "Search a start point" }) : tr({ th: "ค้นหาปลายทาง", en: "Search a destination" })}
            className="h-12 w-full rounded-xl border border-input bg-background pr-3.5 pl-10 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
            autoComplete="off"
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        {/* ตำแหน่งปัจจุบัน: ตัวเลือกแรกของจุดเริ่ม */}
        {target === "from" && query.trim() === "" && (
          <button
            type="button"
            onClick={onUseCurrent}
            disabled={locating}
            className="mb-4 flex w-full items-center gap-3 rounded-xl border bg-card p-3.5 text-left hover:bg-muted/60 disabled:opacity-60"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground" aria-hidden="true">
              <LocateFixed className="size-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-[15px] font-semibold">
                {locating ? tr({ th: "กำลังหาตำแหน่ง…", en: "Finding you…" }) : tr({ th: "ใช้ตำแหน่งปัจจุบัน", en: "Use current location" })}
              </span>
              <span className="text-xs text-muted-foreground">
                {origin.id === CURRENT_LOCATION_ID
                  ? tr({ th: "กำลังใช้อยู่ · แตะเพื่ออัปเดต", en: "In use · tap to refresh" })
                  : tr({ th: "ขออนุญาตตำแหน่งจากเบราว์เซอร์", en: "Asks your browser for permission" })}
              </span>
            </span>
          </button>
        )}

        {groups.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {tr({ th: "ไม่พบสถานที่ ลองพิมพ์ชื่ออื่น", en: "No places found. Try another name." })}
          </p>
        )}

        {groups.map(({ kind, places }) => {
          const Icon = KIND[kind].icon;
          return (
            <section key={kind} className="mb-4 flex flex-col gap-1.5" aria-label={tr(KIND[kind].label)}>
              <h2 className="text-xs font-semibold tracking-wide text-muted-foreground">{tr(KIND[kind].label)}</h2>
              <ul className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
                {places.map((p, i) => {
                  const isOther = (target === "from" ? destination.id : origin.id) === p.id;
                  return (
                    <li key={p.id} className={cn(i > 0 && "border-t")}>
                      <button
                        type="button"
                        disabled={isOther}
                        onClick={() => onPick(target, p.id)}
                        className="flex w-full items-center gap-3 px-3.5 py-3 text-left hover:bg-muted/60 disabled:opacity-40"
                      >
                        <Icon className="size-4.5 shrink-0 text-brand" aria-hidden="true" />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-sm font-medium">{tr(p.name)}</span>
                          <span className="text-xs text-muted-foreground">
                            {p.city === "cnx" ? tr({ th: "เชียงใหม่", en: "Chiang Mai" }) : tr({ th: "กรุงเทพฯ", en: "Bangkok" })}
                            {isOther && ` · ${target === "from" ? tr({ th: "เป็นปลายทางอยู่", en: "already the destination" }) : tr({ th: "เป็นจุดเริ่มอยู่", en: "already the start" })}`}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        <p className="text-xs text-muted-foreground">
          {tr({ th: "รายการสถานที่ตัวอย่างสำหรับต้นแบบ ของจริงค้นผ่านแผนที่", en: "Sample places for the prototype; the real app searches a map service" })}
        </p>
      </div>
    </div>
  );
}
