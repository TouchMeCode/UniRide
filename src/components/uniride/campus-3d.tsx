"use client";

// ผังอาคาร 3D แบบ isometric: ประตู → อาคาร 11 → ลิฟต์ → ชั้น 4
// ไอเดียใหม่ "300 เมตรสุดท้าย": เวลาเดินในมหาวิทยาลัยและรอลิฟต์ ที่แอปแผนที่ทั่วไปไม่นับ
// ทำด้วย CSS 3D ล้วน (แผ่นพื้นแต่ละชั้นยกด้วย translateZ) ไม่มี dependency

import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { useTrip } from "./trip-context";

const FLOORS = 5;
const FLOOR_GAP = 22; // ระยะห่างแต่ละชั้น (px)
const TARGET_FLOOR = 4;

export function Campus3D() {
  const { tr } = useLang();
  const steps = useTrip().plan.campus;
  const total = steps.reduce((sum, s) => sum + s.minutes, 0);

  return (
    <div className="grid grid-cols-[132px_1fr] items-center gap-4">
      {/* ฉาก 3D: aria-hidden เพราะข้อมูลเดียวกันมีในรายการข้อความด้านขวาแล้ว */}
      <div className="relative h-40" style={{ perspective: "600px" }} aria-hidden="true">
        <div
          className="absolute top-[58%] left-1/2 size-20"
          style={{ transform: "translate(-50%, -50%) rotateX(58deg) rotateZ(-45deg)", transformStyle: "preserve-3d" }}
        >
          {/* พื้นดิน + ทางเดินจากประตู */}
          <div className="absolute -inset-5 rounded-md bg-muted" />
          <div className="absolute top-1/2 -left-5 h-1.5 w-5 -translate-y-1/2 bg-[repeating-linear-gradient(to_right,var(--muted-foreground)_0_3px,transparent_3px_6px)]" />

          {/* แผ่นพื้นแต่ละชั้น: ชั้นเป้าหมายเป็นสีแบรนด์ */}
          {Array.from({ length: FLOORS }, (_, i) => {
            const floor = i + 1;
            const isTarget = floor === TARGET_FLOOR;
            return (
              <div
                key={floor}
                className={cn(
                  "absolute inset-0 rounded-[3px] border",
                  isTarget ? "border-brand bg-brand/85" : "border-input bg-card/80",
                )}
                style={{ transform: `translateZ(${i * FLOOR_GAP}px)` }}
              />
            );
          })}

          {/* ปล่องลิฟต์: เสาตั้งตรงจากพื้นถึงชั้นบนสุด (พับแผ่นตั้งขึ้นด้วย rotateX) */}
          <div
            className="absolute right-2 bottom-2 w-3 bg-foreground/70"
            style={{ height: (FLOORS - 1) * FLOOR_GAP, transformOrigin: "bottom", transform: "rotateX(-90deg)" }}
          />
        </div>
      </div>

      <ol className="flex flex-col gap-2.5">
        {steps.map((step, i) => (
          <li key={i} className="flex items-start justify-between gap-2 text-[13px]">
            <span className="flex gap-2">
              <span className="tabular mt-px inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">
                {i + 1}
              </span>
              {tr(step.title)}
            </span>
            <span className="tabular shrink-0 text-muted-foreground">{step.minutes}′</span>
          </li>
        ))}
        <li className="flex justify-between border-t pt-2 text-[13px] font-semibold">
          <span>{tr({ th: "รวมในมหาวิทยาลัย", en: "Total on campus" })}</span>
          <span className="tabular">
            {total} {tr({ th: "นาที", en: "min" })}
          </span>
        </li>
      </ol>
    </div>
  );
}
