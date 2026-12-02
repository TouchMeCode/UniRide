"use client";

// จุดเริ่ม + ปลายทาง + แผนการเดินทางที่คำนวณแล้ว ส่งให้ทุกหน้าจอผ่าน Context
// (หลายหน้าจอต้องใช้ชื่อสถานที่ ถ้าส่งเป็น props ต้องส่งต่อกันหลายชั้น)

import { createContext, useContext } from "react";
import { PLACES, type Place } from "@/lib/places";
import { planTrip, type TripPlan } from "@/lib/route-gen";

export type TripContextValue = {
  origin: Place;
  destination: Place;
  plan: TripPlan;
  usingCurrentLocation: boolean;
};

const fallbackOrigin = PLACES.find((p) => p.id === "dorm-latphrao")!;
const fallbackDestination = PLACES.find((p) => p.id === "spu")!;

const TripContext = createContext<TripContextValue>({
  origin: fallbackOrigin,
  destination: fallbackDestination,
  plan: planTrip(fallbackOrigin, fallbackDestination),
  usingCurrentLocation: false,
});

export const TripProvider = TripContext.Provider;

export function useTrip() {
  return useContext(TripContext);
}

// ชื่อสั้นสำหรับป้ายบนแผนที่ (ชื่อเต็มยาวเกินป้าย)
export function shortLabel(text: string, max = 16): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
