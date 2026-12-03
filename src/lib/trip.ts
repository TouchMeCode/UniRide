// ข้อมูลตัวอย่างและตรรกะคำนวณเวลาของ UniRide
// ไฟล์นี้ไม่มี React เลย → ทดสอบแยกได้ และวันหน้าย้ายไปเป็น API (เช่นเขียนด้วย Go) ได้ทั้งก้อน
// ข้อความเป็น Text ({ th, en }) เพื่อรองรับสองภาษา

import type { Text } from "./i18n";

export type Mode = "rail" | "bus" | "car" | "motorbike" | "bike";
export type LegMode = Mode | "walk";

export type Leg = {
  mode: LegMode;
  title: Text;
  detail: Text;
  minutes: number;
};

export type Route = {
  id: string;
  title: Text;
  modes: Mode[];
  // ช่วงเวลาเดินทาง (นาที): วันเร็ว ↔ วันช้า
  // ใช้ "ช่วง" แทนตัวเลขเดียว เพราะเวลาจริงแกว่งตามจราจร ตัวเลขเดียวทำให้เข้าใจผิดว่าแน่นอน
  minMinutes: number;
  maxMinutes: number;
  distanceKm: number;
  costBaht: number;
  // % ของวันที่เดินทางจริงใช้เวลาไม่เกิน maxMinutes
  // = โอกาสทันเรียน ถ้าออกตามเวลาที่แอปแนะนำ (เพราะเวลาแนะนำคิดจาก maxMinutes)
  reliability: number;
  co2Grams: number; // คาร์บอนต่อเที่ยว (ค่าประมาณ)
  stepFree: boolean; // ไปได้โดยไม่ต้องขึ้นบันได (ลิฟต์/ทางลาดครบ)
  accessNote: Text;
  note: Text;
  legs: Leg[];
};

export const TRIP = {
  from: { th: "หอพัก ซ.ลาดพร้าว 1", en: "Dorm, Lat Phrao Soi 1" } as Text,
  to: { th: "มหาวิทยาลัยศรีปทุม บางเขน", en: "Sripatum University, Bang Khen" } as Text,
  toShort: { th: "ม.ศรีปทุม บางเขน", en: "SPU Bang Khen" } as Text,
  // เวลาจำลองของเดโม ตายตัวเพื่อให้พรีเซนต์ได้ผลเหมือนเดิมทุกครั้ง
  nowMinutes: toMinutes("07:52"),
  dayLabel: { th: "พุธ 2 ธ.ค.", en: "Wed, 2 Dec" } as Text,
  firstClass: {
    code: "DSG121",
    name: { th: "Human-Centered Design", en: "Human-Centered Design" } as Text,
    start: "09:00",
    room: { th: "อาคาร 11 ห้อง 1104", en: "Building 11, Room 1104" } as Text,
  },
};

const WALK_TO_GATE: Text = { th: "เดินเข้ามหาวิทยาลัย ประตู 1", en: "Walk into campus, Gate 1" };

export const ROUTES: Route[] = [
  {
    id: "bts-walk",
    title: { th: "BTS + เดิน", en: "BTS + walk" },
    modes: ["rail"],
    minMinutes: 28,
    maxMinutes: 36,
    distanceKm: 8.5,
    costBaht: 44,
    reliability: 94,
    co2Grams: 260,
    stepFree: true,
    accessNote: { th: "ลิฟต์ทั้งสองสถานี ทางเดินมีหลังคา 80%", en: "Lifts at both stations, 80% covered walkway" },
    note: { th: "ไม่ขึ้นกับรถติดบนถนน", en: "Not affected by road traffic" },
    legs: [
      { mode: "walk", title: { th: "เดินไปสถานี BTS ห้าแยกลาดพร้าว", en: "Walk to Ha Yaek Lat Phrao BTS" }, detail: { th: "450 ม.", en: "450 m" }, minutes: 6 },
      {
        mode: "rail",
        title: { th: "BTS ห้าแยกลาดพร้าว → บางบัว", en: "BTS Ha Yaek Lat Phrao → Bang Bua" },
        detail: { th: "สายสุขุมวิท · 6 สถานี · ขบวนทุก 4–6 นาที", en: "Sukhumvit Line · 6 stops · every 4–6 min" },
        minutes: 17,
      },
      { mode: "walk", title: WALK_TO_GATE, detail: { th: "400 ม.", en: "400 m" }, minutes: 5 },
    ],
  },
  {
    id: "bus-walk",
    title: { th: "รถเมล์ + เดิน", en: "Bus + walk" },
    modes: ["bus"],
    minMinutes: 35,
    maxMinutes: 55,
    distanceKm: 10.2,
    costBaht: 20,
    reliability: 72,
    co2Grams: 820,
    stepFree: true,
    accessNote: { th: "รถเมล์ชานต่ำบางคัน ป้ายไม่มีหลังคา", en: "Some low-floor buses, uncovered stop" },
    note: { th: "ถูกสุด แต่ช่วงเช้ารถติดบนพหลโยธิน", en: "Cheapest, but Phahonyothin is jammed in the morning" },
    legs: [
      { mode: "walk", title: { th: "เดินไปป้ายรถเมล์ เซ็นทรัลลาดพร้าว", en: "Walk to Central Lat Phrao bus stop" }, detail: { th: "300 ม.", en: "300 m" }, minutes: 4 },
      {
        mode: "bus",
        title: { th: "รถเมล์สาย 39 → ป้ายหน้ามหาวิทยาลัย", en: "Bus 39 → university stop" },
        detail: { th: "รอรถ 5–15 นาที · 14 ป้าย", en: "Wait 5–15 min · 14 stops" },
        minutes: 34,
      },
      { mode: "walk", title: WALK_TO_GATE, detail: { th: "150 ม.", en: "150 m" }, minutes: 3 },
    ],
  },
  {
    id: "car",
    title: { th: "รถส่วนตัว", en: "Car" },
    modes: ["car"],
    minMinutes: 22,
    maxMinutes: 48,
    distanceKm: 8.1,
    costBaht: 65,
    reliability: 61,
    co2Grams: 1380,
    stepFree: true,
    accessNote: { th: "ที่จอดสำหรับผู้พิการ อาคารจอดรถ A ชั้น 1", en: "Accessible parking, Car Park A level 1" },
    note: { th: "เร็วสุดในวันที่ถนนโล่ง แต่แกว่งมากที่สุด", en: "Fastest on a clear day, but the least predictable" },
    legs: [
      { mode: "car", title: { th: "ขับรถทางพหลโยธิน", en: "Drive via Phahonyothin Rd" }, detail: { th: "จราจรหนาแน่นช่วงแยกเกษตร", en: "Heavy traffic at Kaset junction" }, minutes: 24 },
      { mode: "walk", title: { th: "จอดรถอาคารจอด → ห้องเรียน", en: "Car park → classroom" }, detail: { th: "ค่าจอดรวมในค่าใช้จ่ายแล้ว", en: "Parking fee included in cost" }, minutes: 4 },
    ],
  },
  {
    // มอเตอร์ไซค์: เร็วและถูกเพราะแทรกรถติดได้ แต่ช่วงเวลากว้างกว่ารถไฟฟ้า (ไฟแดง/จุดติดหนัก) และเสี่ยงสุดตอนฝนตก
    id: "motorbike",
    title: { th: "มอเตอร์ไซค์", en: "Motorbike" },
    modes: ["motorbike"],
    minMinutes: 21,
    maxMinutes: 30,
    distanceKm: 8.3,
    costBaht: 15,
    reliability: 88,
    co2Grams: 500,
    stepFree: false,
    accessNote: { th: "ไม่เหมาะกับผู้ที่ต้องการทางลาด", en: "Not suitable for step-free travel" },
    note: { th: "เร็วและถูก แต่เปียกฝนและเสี่ยงอุบัติเหตุกว่า", en: "Quick and cheap, but exposed to rain and riskier" },
    legs: [
      { mode: "motorbike", title: { th: "ขี่ตามถนนวิภาวดีฝั่งคู่ขนาน", en: "Ride the Vibhavadi frontage road" }, detail: { th: "8.3 กม. · รวมค่าน้ำมันและค่าจอด", en: "8.3 km · fuel and parking included" }, minutes: 18 },
      { mode: "walk", title: { th: "จอดที่จอดมอเตอร์ไซค์ ประตู 3", en: "Motorbike parking, Gate 3" }, detail: { th: "150 ม.", en: "150 m" }, minutes: 3 },
    ],
  },
  {
    // จักรยาน: ฟรีและเวลานิ่ง (ไม่ติดรถ) แต่ช้ากว่ามอเตอร์ไซค์ ใช้แรง และกระทบหนักสุดตอนฝนตก
    id: "bike",
    title: { th: "จักรยาน", en: "Bicycle" },
    modes: ["bike"],
    minMinutes: 37,
    maxMinutes: 42,
    distanceKm: 8.3,
    costBaht: 0,
    reliability: 96,
    co2Grams: 0,
    stepFree: false,
    accessNote: { th: "ไม่เหมาะกับผู้ที่ต้องการทางลาด", en: "Not suitable for step-free travel" },
    note: { th: "ฟรีและนิ่งที่สุด แต่ใช้แรงและขึ้นกับฝน", en: "Free and steady, but tiring and weather-dependent" },
    legs: [
      { mode: "bike", title: { th: "ปั่นตามถนนวิภาวดีฝั่งคู่ขนาน", en: "Ride the Vibhavadi frontage road" }, detail: { th: "8.3 กม. · ทางราบ", en: "8.3 km · flat" }, minutes: 36 },
      { mode: "walk", title: { th: "จอดจักรยานใกล้ประตู 3", en: "Park bike near Gate 3" }, detail: { th: "100 ม.", en: "100 m" }, minutes: 2 },
    ],
  },
];

// ตัวเลือกเรียกรถ ใช้เฉพาะ "แผนสำรอง" ตอนออกช้า (ไม่อยู่ในรายการเส้นทางปกติ)
export const RIDE_HAIL: Route = {
  id: "ride-hail",
  title: { th: "เรียกรถ (Grab / Bolt)", en: "Ride-hailing (Grab / Bolt)" },
  modes: ["car"],
  minMinutes: 18,
  maxMinutes: 30,
  distanceKm: 8.1,
  costBaht: 170,
  reliability: 80,
  co2Grams: 1380,
  stepFree: true,
  accessNote: { th: "ส่งถึงหน้าอาคาร", en: "Drop-off at the building" },
  note: { th: "ส่งถึงหน้าอาคาร ไม่ต้องหาที่จอด", en: "Door-to-building, no parking needed" },
  legs: [],
};

export const MODE_LABEL: Record<LegMode, Text> = {
  rail: { th: "รถไฟฟ้า", en: "Rail" },
  bus: { th: "รถเมล์", en: "Bus" },
  car: { th: "รถส่วนตัว", en: "Car" },
  motorbike: { th: "มอเตอร์ไซค์", en: "Motorbike" },
  bike: { th: "จักรยาน", en: "Bike" },
  walk: { th: "เดิน", en: "Walk" },
};

// เวลาเดินภายในมหาวิทยาลัย (ไอเดียใหม่: 300 เมตรสุดท้ายที่แอปแผนที่ทั่วไปไม่รู้)
export const CAMPUS_STEPS: { title: Text; minutes: number; floor: number }[] = [
  { title: { th: "ประตู 1 → อาคาร 11", en: "Gate 1 → Building 11" }, minutes: 4, floor: 0 },
  { title: { th: "รอลิฟต์ (คนเยอะช่วง 08:45–08:55)", en: "Wait for lift (busy 08:45–08:55)" }, minutes: 3, floor: 1 },
  { title: { th: "ขึ้นชั้น 4 → ห้อง 1104", en: "Up to level 4 → Room 1104" }, minutes: 1, floor: 4 },
];

// ---------- เวลา ----------

// "08:14" → 494 (นาทีนับจากเที่ยงคืน) คิดเลขเวลาเป็นจำนวนเต็มง่ายกว่าและไม่มีปัญหาเขตเวลา
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

// 494 → "08:14"
export function toClock(totalMinutes: number): string {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// หัวใจของแอป: ต้องออกจากบ้านกี่โมง
// ใช้ "เวลากรณีช้า" (maxMinutes) ไม่ใช่ค่าเฉลี่ย — ถ้าใช้ค่าเฉลี่ย ครึ่งหนึ่งของวันจะไปสาย
export function leaveBy(classStart: string, route: Route, bufferMinutes: number): number {
  return toMinutes(classStart) - route.maxMinutes - bufferMinutes;
}

// เวลาที่ควรเด้งแจ้งเตือน = เวลาออก − เวลาเตือนล่วงหน้า
export function alertAt(leaveMinutes: number, remindBefore: number): number {
  return leaveMinutes - remindBefore;
}

// เวลาตื่น = เวลาออก − เวลาเตรียมตัว (อาบน้ำ แต่งตัว กินข้าว)
export function wakeAt(leaveMinutes: number, prepMinutes: number): number {
  return leaveMinutes - prepMinutes;
}

// วันสอบ: เผื่อเวลาเพิ่ม เพราะสายไม่ได้เลย
export const EXAM_EXTRA_BUFFER = 15;

export type Confidence = "ok" | "warn" | "risk";

// แปลง % เป็นระดับ เพื่อแสดงเป็น "ไอคอน+คำ+สี" ไม่ใช่สีอย่างเดียว (คนตาบอดสีก็อ่านได้)
export function confidenceLevel(reliability: number): Confidence {
  if (reliability >= 90) return "ok";
  if (reliability >= 70) return "warn";
  return "risk";
}

// ---------- สภาพอากาศ ----------

// ฝนตกกระทบแต่ละประเภทไม่เท่ากัน: รถไฟฟ้าแทบไม่กระทบ มอเตอร์ไซค์และจักรยานกระทบหนักสุด (ต้องจอดหลบฝน ถนนลื่น)
const RAIN_IMPACT: Record<Mode, { extraMax: number; reliabilityDrop: number }> = {
  rail: { extraMax: 3, reliabilityDrop: 2 },
  bus: { extraMax: 12, reliabilityDrop: 14 },
  car: { extraMax: 15, reliabilityDrop: 13 },
  motorbike: { extraMax: 10, reliabilityDrop: 30 },
  bike: { extraMax: 8, reliabilityDrop: 40 },
};

// คืน "สำเนาใหม่" ของเส้นทางที่ปรับแล้ว ไม่แก้ข้อมูลต้นฉบับ (ข้อมูลเดิมยังใช้ซ้ำได้ตอนฝนหยุด)
//   rain:      ฝนตก → แต่ละประเภทช้าลงไม่เท่ากัน
//   railDelay: รถไฟฟ้าขัดข้อง → เพิ่มเวลาเฉพาะเส้นทางที่ใช้รถไฟฟ้า (นาที)
export function applyConditions(route: Route, conditions: { rain: boolean; railDelay?: number }): Route {
  let maxMinutes = route.maxMinutes;
  let reliability = route.reliability;

  if (conditions.rain) {
    const impact = RAIN_IMPACT[route.modes[0]];
    maxMinutes += impact.extraMax;
    reliability -= impact.reliabilityDrop;
  }
  if (conditions.railDelay && route.modes.includes("rail")) {
    maxMinutes += conditions.railDelay;
    reliability -= 4;
  }

  if (maxMinutes === route.maxMinutes && reliability === route.reliability) return route;
  return { ...route, maxMinutes, reliability: Math.max(5, reliability) };
}

export type SortBy = "reliability" | "time" | "cost";

// ค่าเริ่มต้นเรียงตามความน่าเชื่อถือ เพราะผู้ใช้กลัว "ไปสาย" มากกว่าอยาก "เร็วที่สุด" (จาก HMW)
export function rankRoutes(routes: Route[], sortBy: SortBy = "reliability"): Route[] {
  const copy = [...routes]; // sort() แก้ array เดิม จึงทำสำเนาก่อน
  if (sortBy === "time") return copy.sort((a, b) => a.maxMinutes - b.maxMinutes);
  if (sortBy === "cost") return copy.sort((a, b) => a.costBaht - b.costBaht || b.reliability - a.reliability);
  return copy.sort((a, b) => b.reliability - a.reliability || a.maxMinutes - b.maxMinutes);
}

// ---------- แผนสำรองเมื่อออกช้า ----------

export type PlanBStatus = "on-time" | "maybe" | "late";

export type PlanBOption = {
  route: Route;
  earliest: number; // เวลาถึงเร็วสุด
  latest: number; // เวลาถึงช้าสุด
  status: PlanBStatus;
};

// ถ้าออกตอน departAt จะถึงทันไหม
//   on-time: แม้วันช้าก็ถึงก่อนเข้าเรียน
//   maybe:   วันเร็วทัน วันช้าไม่ทัน
//   late:    แม้วันเร็วก็ไม่ทัน
export function planB(departAt: number, classStart: string, routes: Route[]): PlanBOption[] {
  const start = toMinutes(classStart);
  const order: Record<PlanBStatus, number> = { "on-time": 0, maybe: 1, late: 2 };
  return routes
    .map((route) => {
      const earliest = departAt + route.minMinutes;
      const latest = departAt + route.maxMinutes;
      const status: PlanBStatus = latest <= start ? "on-time" : earliest <= start ? "maybe" : "late";
      return { route, earliest, latest, status };
    })
    .sort((a, b) => order[a.status] - order[b.status] || a.latest - b.latest);
}

// ---------- ค่าใช้จ่าย / คาร์บอน ----------

// ค่าเดินทางต่อเดือน (ไป-กลับ) — ใช้ในหน้าสรุป
export function monthlyCost(route: Route, schoolDays: number): number {
  return route.costBaht * 2 * schoolDays;
}

// คาร์บอนที่ลดได้ เทียบกับการขับรถเองเที่ยวเดียวกัน (กรัม)
export function co2SavedVsCar(route: Route): number {
  const car = ROUTES.find((r) => r.id === "car")!;
  return Math.max(0, car.co2Grams - route.co2Grams);
}
