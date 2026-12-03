// วางแผนการเดินทางจากจุดเริ่ม → ปลายทางใดก็ได้
//   1) ถ้าเป็นคู่ที่เตรียมข้อมูลละเอียดไว้ (destinations.ts) → ใช้ข้อมูลชุดนั้น
//   2) ถ้าไม่ใช่ → ประมาณเวลาจากระยะทางจริงระหว่างพิกัด × ความเร็วเฉลี่ยของแต่ละประเภทรถ
// ข้อ 2 เป็น "ค่าประมาณสำหรับต้นแบบ" ไม่ใช่ข้อมูลจราจรจริง (ของจริงจะเรียก API แผนที่)

import type { Text } from "./i18n";
import { CURATED, GENERIC_CAMPUS, type CampusStep } from "./destinations.ts";
import { haversineKm, type Place } from "./places.ts";
import { RIDE_HAIL, type Leg, type Mode, type Route } from "./trip.ts";

export type TripPlan = {
  routes: Route[];
  rideHail: Route;
  campus: CampusStep[];
  room: Text;
  roadKm: number;
  tooFar: boolean; // ไกลเกินกว่าจะเป็นการเดินทางประจำวัน
};

// ถนนจริงคดเคี้ยวกว่าเส้นตรง ~35%
export const ROAD_FACTOR = 1.35;
// เกินนี้ไม่ใช่การเดินทางไปเรียน/ทำงานประจำวันแล้ว
export const MAX_DAILY_KM = 60;

const round1 = (n: number) => Math.round(n * 10) / 10;

export function roadKm(from: Place, to: Place): number {
  return round1(haversineKm(from, to) * ROAD_FACTOR);
}

// สร้างเส้นทางหนึ่งเส้น: ทุกช่วงรวมกันต้องเท่ากับเวลาวันเร็ว (minMinutes) ให้ไทม์ไลน์ตรงกับช่วงเวลาเสมอ
function build(
  id: string,
  mode: Mode,
  title: Text,
  km: number,
  min: number,
  max: number,
  baht: number,
  reliability: number,
  note: Text,
  legs: Leg[],
): Route {
  const co2PerKm: Record<Mode, number> = { rail: 30, bus: 80, car: 170, motorbike: 60, bike: 0 };
  return {
    id,
    title,
    modes: [mode],
    minMinutes: min,
    maxMinutes: max,
    distanceKm: km,
    costBaht: baht,
    reliability,
    co2Grams: Math.round(co2PerKm[mode] * km),
    stepFree: mode !== "motorbike" && mode !== "bike",
    accessNote: { th: "ตรวจสอบทางลาดและลิฟต์ก่อนเดินทาง", en: "Check ramps and lifts before you go" },
    note,
    legs,
  };
}

const walkLeg = (title: Text, minutes: number): Leg => ({ mode: "walk", title, detail: { th: "เดิน", en: "Walk" }, minutes });

export function generateRoutes(from: Place, to: Place): Route[] {
  const km = roadKm(from, to);
  if (km > MAX_DAILY_KM) return [];
  const routes: Route[] = [];
  const toName = to.name;
  const fromName = from.name;
  const cnx = from.city === "cnx" || to.city === "cnx";

  // รถไฟฟ้า: ทั้งสองฝั่งต้องเดินถึงสถานี และอยู่เมืองเดียวกัน
  if (from.rail && to.rail && from.city === to.city && km >= 3) {
    const ride = Math.round((km / 32) * 60 + 3);
    const min = 6 + ride + 6;
    routes.push(
      build("gen-rail", "rail", { th: "รถไฟฟ้า + เดิน", en: "Rail + walk" }, km, min, min + 4 + Math.round(ride * 0.2), Math.min(62, Math.round(17 + 2.2 * km)), 93,
        { th: "ไม่ขึ้นกับรถติดบนถนน", en: "Not affected by road traffic" },
        [
          walkLeg({ th: `เดินไปสถานีใกล้${fromName.th}`, en: `Walk to the station near ${fromName.en}` }, 6),
          { mode: "rail", title: { th: `รถไฟฟ้า → สถานีใกล้${toName.th}`, en: `Rail → station near ${toName.en}` }, detail: { th: `${km} กม.`, en: `${km} km` }, minutes: ride },
          walkLeg({ th: `เดินไป${toName.th}`, en: `Walk to ${toName.en}` }, 6),
        ]),
    );
  }

  // รถเมล์ (เชียงใหม่ = รถแดง)
  if (km >= 1.5) {
    const ride = Math.round((km / 16) * 60 * 0.85 + 5);
    const min = 4 + ride + 4;
    const max = Math.round(8 + (km / 16) * 60 * 1.5 + 15);
    const title: Text = cnx ? { th: "รถแดง + เดิน", en: "Songthaew + walk" } : { th: "รถเมล์ + เดิน", en: "Bus + walk" };
    routes.push(
      build("gen-bus", "bus", title, km, min, Math.max(max, min + 5), cnx ? 30 : 20, Math.max(55, Math.round(74 - Math.max(0, km - 10) / 2)),
        { th: "ถูกที่สุด แต่เวลาขึ้นกับรถติดและการรอรถ", en: "Cheapest, but depends on traffic and waiting" },
        [
          walkLeg({ th: "เดินไปป้ายรถ", en: "Walk to the stop" }, 4),
          { mode: "bus", title: cnx ? { th: `รถแดง → ${toName.th}`, en: `Songthaew → ${toName.en}` } : { th: `รถเมล์ → ${toName.th}`, en: `Bus → ${toName.en}` }, detail: { th: "รอรถ 5–15 นาที", en: "Wait 5–15 min" }, minutes: ride },
          walkLeg({ th: `เดินไป${toName.th}`, en: `Walk to ${toName.en}` }, 4),
        ]),
    );
  }

  // รถส่วนตัว: เร็วในวันถนนโล่ง แต่แกว่งมากที่สุด
  {
    const ride = Math.max(3, Math.round((km / 22) * 60 * 0.75));
    const min = ride + 4;
    const max = Math.round(4 + (km / 22) * 60 * 1.9);
    routes.push(
      build("gen-car", "car", { th: "รถส่วนตัว", en: "Car" }, km, min, Math.max(max, min + 4), Math.round(km * 3.5 + 40), Math.max(45, Math.round(70 - km / 2)),
        { th: "เร็วในวันถนนโล่ง แต่แกว่งมากที่สุด", en: "Fast on a clear day, but the least predictable" },
        [
          { mode: "car", title: { th: `ขับรถไป${toName.th}`, en: `Drive to ${toName.en}` }, detail: { th: "รวมค่าน้ำมันและที่จอด", en: "Fuel and parking included" }, minutes: ride },
          walkLeg({ th: "จอดรถ → ปลายทาง", en: "Car park → destination" }, 4),
        ]),
    );
  }

  // มอเตอร์ไซค์: แทรกรถติดได้ เร็วกว่ารถยนต์ช่วงเร่งด่วน (~28 กม./ชม.) และไปได้ทุกระยะที่เดินทางประจำวันได้
  //   ค่าใช้จ่าย ≈ ค่าน้ำมัน 1 บาท/กม. + ค่าจอด 5 บาท · ยิ่งไกลยิ่งเจอจุดติดหนัก/ไฟแดงมาก โอกาสทันจึงลดลงตามระยะ
  {
    const ride = Math.max(2, Math.round((km / 28) * 60));
    const min = ride + 3;
    routes.push(
      build("gen-motorbike", "motorbike", { th: "มอเตอร์ไซค์", en: "Motorbike" }, km, min, min + 3 + Math.round(ride * 0.4), Math.round(km + 5), Math.max(70, Math.round(92 - km / 2)),
        { th: "เร็วและถูก แต่เปียกฝนและเสี่ยงอุบัติเหตุกว่า", en: "Quick and cheap, but exposed to rain and riskier" },
        [
          { mode: "motorbike", title: { th: `ขี่ไป${toName.th}`, en: `Ride to ${toName.en}` }, detail: { th: `${km} กม. · รวมค่าน้ำมันและค่าจอด`, en: `${km} km · fuel and parking included` }, minutes: ride },
          walkLeg({ th: "จอดมอเตอร์ไซค์ → ปลายทาง", en: "Motorbike parking → destination" }, 3),
        ]),
    );
  }

  // จักรยาน: เฉพาะระยะที่ปั่นไหว
  if (km <= 15) {
    const ride = Math.max(2, Math.round((km / 14) * 60));
    const min = ride + 2;
    routes.push(
      build("gen-bike", "bike", { th: "จักรยาน", en: "Bicycle" }, km, min, min + 2 + Math.round(ride * 0.1), 0, 96,
        { th: "ฟรีและนิ่งที่สุด แต่ใช้แรงและขึ้นกับฝน", en: "Free and steady, but tiring and weather-dependent" },
        [
          { mode: "bike", title: { th: `ปั่นไป${toName.th}`, en: `Ride to ${toName.en}` }, detail: { th: `${km} กม.`, en: `${km} km` }, minutes: ride },
          walkLeg({ th: "จอดจักรยาน", en: "Park the bike" }, 2),
        ]),
    );
  }

  return routes;
}

export function planTrip(from: Place, to: Place): TripPlan {
  const curated = CURATED.find((c) => c.from === from.id && c.to === to.id);
  const km = roadKm(from, to);
  if (curated) {
    return { routes: curated.routes, rideHail: curated.rideHail, campus: curated.campus, room: curated.room, roadKm: km, tooFar: false };
  }
  const routes = generateRoutes(from, to);
  const car = routes.find((r) => r.modes[0] === "car");
  return {
    routes,
    // เรียกรถ: ใช้เวลาใกล้กับรถส่วนตัว แต่ไม่ต้องหาที่จอด
    rideHail: car
      ? { ...RIDE_HAIL, id: "gen-ride", minMinutes: Math.max(3, car.minMinutes - 4), maxMinutes: Math.max(car.minMinutes, car.maxMinutes - 6), distanceKm: km, costBaht: Math.round(40 + km * 12), reliability: 80 }
      : RIDE_HAIL,
    campus: GENERIC_CAMPUS,
    room: to.kind === "university" ? { th: "อาคารเรียนรวม ชั้น 4", en: "Lecture building, level 4" } : to.name,
    roadKm: km,
    tooFar: routes.length === 0,
  };
}
