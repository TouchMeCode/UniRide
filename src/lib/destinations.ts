// เส้นทางที่เตรียมข้อมูลละเอียดไว้ สำหรับคู่จุดเริ่ม → มหาวิทยาลัยที่ใช้บ่อย
// ข้อมูลทั้งหมดเป็นตัวอย่างที่สมมติขึ้นสำหรับต้นแบบ (เวลา ค่าโดยสาร % ทันเรียน) ต้องเช็กกับข้อมูลจริงก่อนใช้
//
// แยกจาก trip.ts เพราะ trip.ts คือ "สูตรคำนวณ" ส่วนไฟล์นี้คือ "ข้อมูล" — เพิ่มมหาวิทยาลัยใหม่แก้ไฟล์นี้ไฟล์เดียว

import type { Text } from "./i18n";
import { RIDE_HAIL, ROUTES, TRIP, CAMPUS_STEPS, type Leg, type Mode, type Route } from "./trip.ts";

export type CampusStep = { title: Text; minutes: number; floor: number };

// คู่ "จุดเริ่ม → ปลายทาง" ที่เตรียมข้อมูลละเอียดไว้ (id อ้างอิง places.ts)
// คู่อื่นที่ไม่อยู่ในนี้ route-gen.ts จะประมาณให้จากระยะทาง
export type CuratedTrip = {
  from: string;
  to: string;
  room: Text; // ห้องเรียนคาบแรก
  routes: Route[];
  rideHail: Route; // ตัวเลือกเรียกรถในแผนสำรอง
  campus: CampusStep[]; // เดินจากประตูถึงห้องเรียน
};

// ฟังก์ชันช่วยสร้างเส้นทาง: ใส่ค่าที่ต่างกันจริง ค่าที่เหมือนกันเกือบทุกเส้นทางมีค่าเริ่มต้นให้
// (ไม่งั้นต้องพิมพ์ co2/stepFree/accessNote ซ้ำทุกเส้นทาง และพิมพ์ผิดง่าย)
const CO2_PER_KM: Record<Mode, number> = { rail: 30, bus: 80, car: 170, motorbike: 60, bike: 0 };

function makeRoute(r: {
  id: string;
  mode: Mode;
  title: Text;
  min: number;
  max: number;
  km: number;
  baht: number;
  reliability: number;
  note: Text;
  legs: Leg[];
  stepFree?: boolean;
  accessNote?: Text;
}): Route {
  return {
    id: r.id,
    title: r.title,
    modes: [r.mode],
    minMinutes: r.min,
    maxMinutes: r.max,
    distanceKm: r.km,
    costBaht: r.baht,
    reliability: r.reliability,
    co2Grams: Math.round(CO2_PER_KM[r.mode] * r.km),
    stepFree: r.stepFree ?? (r.mode !== "motorbike" && r.mode !== "bike"),
    accessNote: r.accessNote ?? { th: "ตรวจสอบทางลาดและลิฟต์ก่อนเดินทาง", en: "Check ramps and lifts before you go" },
    note: r.note,
    legs: r.legs,
  };
}

function rideHail(id: string, min: number, max: number, km: number, baht: number, reliability: number): Route {
  return { ...RIDE_HAIL, id, minMinutes: min, maxMinutes: max, distanceKm: km, costBaht: baht, reliability };
}

const walk = (title: Text, detail: Text, minutes: number): Leg => ({ mode: "walk", title, detail, minutes });

const campusSteps = (gate: Text, building: Text): CampusStep[] => [
  { title: { th: `${gate.th} → ${building.th}`, en: `${gate.en} → ${building.en}` }, minutes: 4, floor: 0 },
  { title: { th: "รอลิฟต์ (คนเยอะช่วง 08:45–08:55)", en: "Wait for lift (busy 08:45–08:55)" }, minutes: 3, floor: 1 },
  { title: { th: "ขึ้นชั้น 4 → ห้องเรียน", en: "Up to level 4 → classroom" }, minutes: 1, floor: 4 },
];

export const CURATED: CuratedTrip[] = [
  {
    from: "dorm-latphrao",
    to: "spu",
    room: TRIP.firstClass.room,
    routes: ROUTES,
    rideHail: RIDE_HAIL,
    campus: CAMPUS_STEPS,
  },
  {
    from: "dorm-latphrao",
    to: "ku",
    room: { th: "อาคารเรียนรวม ชั้น 4", en: "Lecture building, level 4" },
    routes: [
      makeRoute({
        id: "ku-bts",
        mode: "rail",
        title: { th: "BTS + เดิน", en: "BTS + walk" },
        min: 22,
        max: 30,
        km: 6.6,
        baht: 37,
        reliability: 95,
        note: { th: "ลงสถานีหน้ามหาวิทยาลัย ไม่ขึ้นกับรถติด", en: "Station at the campus gate, not affected by traffic" },
        legs: [
          walk({ th: "เดินไปสถานี BTS ห้าแยกลาดพร้าว", en: "Walk to Ha Yaek Lat Phrao BTS" }, { th: "450 ม.", en: "450 m" }, 6),
          { mode: "rail", title: { th: "BTS ห้าแยกลาดพร้าว → มหาวิทยาลัยเกษตรศาสตร์", en: "BTS Ha Yaek Lat Phrao → Kasetsart University" }, detail: { th: "สายสุขุมวิท · 4 สถานี", en: "Sukhumvit Line · 4 stops" }, minutes: 11 },
          walk({ th: "เดินเข้ามหาวิทยาลัย ประตูพหลโยธิน", en: "Walk in via the Phahonyothin gate" }, { th: "550 ม.", en: "550 m" }, 7),
        ],
      }),
      makeRoute({
        id: "ku-bus",
        mode: "bus",
        title: { th: "รถเมล์ + เดิน", en: "Bus + walk" },
        min: 30,
        max: 48,
        km: 7.2,
        baht: 20,
        reliability: 74,
        note: { th: "ถูก แต่ช่วงเช้ารถติดแยกเกษตร", en: "Cheap, but the Kaset junction is jammed in the morning" },
        legs: [
          walk({ th: "เดินไปป้ายรถเมล์ เซ็นทรัลลาดพร้าว", en: "Walk to Central Lat Phrao bus stop" }, { th: "300 ม.", en: "300 m" }, 4),
          { mode: "bus", title: { th: "รถเมล์ → หน้ามหาวิทยาลัยเกษตรศาสตร์", en: "Bus → Kasetsart University" }, detail: { th: "รอรถ 5–15 นาที", en: "Wait 5–15 min" }, minutes: 26 },
          walk({ th: "เดินเข้ามหาวิทยาลัย", en: "Walk into campus" }, { th: "400 ม.", en: "400 m" }, 5),
        ],
      }),
      makeRoute({
        id: "ku-car",
        mode: "car",
        title: { th: "รถส่วนตัว", en: "Car" },
        min: 18,
        max: 40,
        km: 6.5,
        baht: 60,
        reliability: 63,
        note: { th: "เร็วในวันถนนโล่ง แต่ที่จอดในมหาวิทยาลัยเต็มเร็ว", en: "Quick on a clear day, but campus parking fills early" },
        legs: [
          { mode: "car", title: { th: "ขับรถทางพหลโยธิน", en: "Drive via Phahonyothin Rd" }, detail: { th: "จราจรหนาแน่นช่วงแยกเกษตร", en: "Heavy traffic at Kaset junction" }, minutes: 20 },
          walk({ th: "จอดรถ → อาคารเรียน", en: "Car park → building" }, { th: "รวมค่าจอดแล้ว", en: "Parking included" }, 5),
        ],
      }),
      makeRoute({
        id: "ku-motorbike",
        mode: "motorbike",
        title: { th: "มอเตอร์ไซค์", en: "Motorbike" },
        min: 17,
        max: 25,
        km: 6.4,
        baht: 12,
        reliability: 89,
        note: { th: "เร็วและถูก ในมหาวิทยาลัยมีที่จอดมอเตอร์ไซค์หลายจุด", en: "Quick and cheap, with motorbike parking across campus" },
        legs: [
          { mode: "motorbike", title: { th: "ขี่ตามถนนวิภาวดีฝั่งคู่ขนาน", en: "Ride the Vibhavadi frontage road" }, detail: { th: "6.4 กม. · รวมค่าน้ำมันและค่าจอด", en: "6.4 km · fuel and parking included" }, minutes: 15 },
          walk({ th: "จอดมอเตอร์ไซค์หน้าอาคาร", en: "Park at the building" }, { th: "50 ม.", en: "50 m" }, 2),
        ],
      }),
      makeRoute({
        id: "ku-bike",
        mode: "bike",
        title: { th: "จักรยาน", en: "Bicycle" },
        min: 27,
        max: 31,
        km: 6.4,
        baht: 0,
        reliability: 96,
        note: { th: "ในมหาวิทยาลัยมีทางจักรยาน", en: "Bike lanes inside campus" },
        legs: [
          { mode: "bike", title: { th: "ปั่นตามถนนวิภาวดีฝั่งคู่ขนาน", en: "Ride the Vibhavadi frontage road" }, detail: { th: "6.4 กม. · ทางราบ", en: "6.4 km · flat" }, minutes: 26 },
          walk({ th: "จอดจักรยานหน้าอาคาร", en: "Park at the building" }, { th: "50 ม.", en: "50 m" }, 2),
        ],
      }),
    ],
    rideHail: rideHail("ku-ride", 15, 26, 6.5, 140, 82),
    campus: campusSteps({ th: "ประตูพหลโยธิน", en: "Phahonyothin gate" }, { th: "อาคารเรียนรวม", en: "Lecture building" }),
  },
  {
    from: "dorm-latphrao",
    to: "cu",
    room: { th: "อาคารเรียนรวม ชั้น 4", en: "Lecture building, level 4" },
    routes: [
      makeRoute({
        id: "cu-mrt",
        mode: "rail",
        title: { th: "MRT + เดิน", en: "MRT + walk" },
        min: 30,
        max: 38,
        km: 13.5,
        baht: 42,
        reliability: 93,
        note: { th: "นั่งยาวสายเดียว ไม่ต้องต่อรถ", en: "One line all the way, no transfer" },
        legs: [
          walk({ th: "เดินไปสถานี MRT พหลโยธิน", en: "Walk to Phahon Yothin MRT" }, { th: "350 ม.", en: "350 m" }, 5),
          { mode: "rail", title: { th: "MRT พหลโยธิน → สามย่าน", en: "MRT Phahon Yothin → Sam Yan" }, detail: { th: "สายสีน้ำเงิน · 13 สถานี", en: "Blue Line · 13 stops" }, minutes: 24 },
          walk({ th: "เดินเข้าจุฬาฯ ฝั่งสามย่าน", en: "Walk in from Sam Yan" }, { th: "400 ม.", en: "400 m" }, 5),
        ],
      }),
      makeRoute({
        id: "cu-bus",
        mode: "bus",
        title: { th: "รถเมล์ + เดิน", en: "Bus + walk" },
        min: 50,
        max: 80,
        km: 14,
        baht: 25,
        reliability: 62,
        note: { th: "ถูกแต่ไกลและต้องต่อรถ", en: "Cheap but long, with a transfer" },
        legs: [
          walk({ th: "เดินไปป้ายรถเมล์", en: "Walk to the bus stop" }, { th: "300 ม.", en: "300 m" }, 4),
          { mode: "bus", title: { th: "รถเมล์ → สามย่าน", en: "Bus → Sam Yan" }, detail: { th: "ต่อรถ 1 ครั้ง", en: "One transfer" }, minutes: 52 },
          walk({ th: "เดินเข้าจุฬาฯ", en: "Walk into campus" }, { th: "300 ม.", en: "300 m" }, 4),
        ],
      }),
      makeRoute({
        id: "cu-car",
        mode: "car",
        title: { th: "รถส่วนตัว", en: "Car" },
        min: 28,
        max: 65,
        km: 13.8,
        baht: 90,
        reliability: 52,
        note: { th: "เข้าเมืองช่วงเช้า เวลาแกว่งมาก", en: "Driving into town in the morning is very unpredictable" },
        legs: [
          { mode: "car", title: { th: "ขับรถทางด่วน → พญาไท", en: "Expressway → Phaya Thai" }, detail: { th: "รวมค่าทางด่วนและที่จอด", en: "Tolls and parking included" }, minutes: 32 },
          walk({ th: "จอดรถ → อาคารเรียน", en: "Car park → building" }, { th: "350 ม.", en: "350 m" }, 4),
        ],
      }),
      makeRoute({
        id: "cu-motorbike",
        mode: "motorbike",
        title: { th: "มอเตอร์ไซค์", en: "Motorbike" },
        min: 34,
        max: 48,
        km: 13.2,
        baht: 25,
        reliability: 84,
        note: { th: "ไกล 13 กม. เร็วกว่ารถยนต์ช่วงรถติด", en: "13 km, faster than a car in traffic" },
        legs: [
          { mode: "motorbike", title: { th: "ขี่ผ่านพหลโยธิน → พญาไท", en: "Ride Phahonyothin → Phaya Thai" }, detail: { th: "13.2 กม. · รวมค่าน้ำมันและค่าจอด", en: "13.2 km · fuel and parking included" }, minutes: 31 },
          walk({ th: "จอดมอเตอร์ไซค์ → อาคารเรียน", en: "Motorbike parking → building" }, { th: "200 ม.", en: "200 m" }, 3),
        ],
      }),
      makeRoute({
        id: "cu-bike",
        mode: "bike",
        title: { th: "จักรยาน", en: "Bicycle" },
        min: 48,
        max: 56,
        km: 13.2,
        baht: 0,
        reliability: 90,
        note: { th: "ไกล 13 กม. เหมาะกับคนปั่นประจำ", en: "13 km — for regular riders" },
        legs: [
          { mode: "bike", title: { th: "ปั่นผ่านพหลโยธิน → พญาไท", en: "Ride Phahonyothin → Phaya Thai" }, detail: { th: "13.2 กม.", en: "13.2 km" }, minutes: 50 },
          walk({ th: "จอดจักรยานหน้าอาคาร", en: "Park at the building" }, { th: "50 ม.", en: "50 m" }, 2),
        ],
      }),
    ],
    rideHail: rideHail("cu-ride", 25, 55, 13.8, 210, 70),
    campus: campusSteps({ th: "ประตูสามย่าน", en: "Sam Yan gate" }, { th: "อาคารเรียนรวม", en: "Lecture building" }),
  },
  {
    from: "dorm-nimman",
    to: "cmu",
    room: { th: "อาคารเรียนรวม ชั้น 4", en: "Lecture building, level 4" },
    routes: [
      makeRoute({
        id: "cmu-songthaew",
        mode: "bus",
        title: { th: "รถแดง + เดิน", en: "Songthaew + walk" },
        min: 12,
        max: 25,
        km: 3.2,
        baht: 30,
        reliability: 72,
        note: { th: "เรียกข้างทาง ตกลงราคาก่อนขึ้น", en: "Hail by the road; agree the fare first" },
        legs: [
          walk({ th: "เดินไปถนนนิมมานเหมินท์", en: "Walk to Nimmanhaemin Rd" }, { th: "200 ม.", en: "200 m" }, 3),
          { mode: "bus", title: { th: "รถแดง (สองแถว) → หน้ามหาวิทยาลัย", en: "Songthaew → university gate" }, detail: { th: "รอรถ 2–10 นาที", en: "Wait 2–10 min" }, minutes: 12 },
          walk({ th: "เดินเข้ามหาวิทยาลัย", en: "Walk into campus" }, { th: "300 ม.", en: "300 m" }, 4),
        ],
      }),
      makeRoute({
        id: "cmu-car",
        mode: "car",
        title: { th: "รถส่วนตัว", en: "Car" },
        min: 10,
        max: 22,
        km: 3,
        baht: 20,
        reliability: 80,
        note: { th: "ใกล้ แต่ที่จอดช่วงเช้าหายาก", en: "Close, but morning parking is hard to find" },
        legs: [
          { mode: "car", title: { th: "ขับรถทางถนนห้วยแก้ว", en: "Drive via Huay Kaew Rd" }, detail: { th: "3 กม.", en: "3 km" }, minutes: 11 },
          walk({ th: "จอดรถ → อาคารเรียน", en: "Car park → building" }, { th: "250 ม.", en: "250 m" }, 3),
        ],
      }),
      makeRoute({
        id: "cmu-motorbike",
        mode: "motorbike",
        title: { th: "มอเตอร์ไซค์", en: "Motorbike" },
        min: 8,
        max: 12,
        km: 2.8,
        baht: 5,
        reliability: 94,
        note: { th: "ใกล้ เร็ว และนิ่ง", en: "Close, quick and predictable" },
        legs: [
          { mode: "motorbike", title: { th: "ขี่ถนนห้วยแก้ว → มหาวิทยาลัย", en: "Ride Huay Kaew Rd → campus" }, detail: { th: "2.8 กม.", en: "2.8 km" }, minutes: 7 },
          walk({ th: "จอดมอเตอร์ไซค์หน้าอาคาร", en: "Park at the building" }, { th: "50 ม.", en: "50 m" }, 1),
        ],
      }),
      makeRoute({
        id: "cmu-bike",
        mode: "bike",
        title: { th: "จักรยาน", en: "Bicycle" },
        min: 12,
        max: 15,
        km: 2.8,
        baht: 0,
        reliability: 97,
        note: { th: "ใกล้และนิ่งที่สุด", en: "Close and the most predictable" },
        legs: [
          { mode: "bike", title: { th: "ปั่นถนนห้วยแก้ว → มหาวิทยาลัย", en: "Ride Huay Kaew Rd → campus" }, detail: { th: "2.8 กม.", en: "2.8 km" }, minutes: 12 },
          walk({ th: "จอดจักรยานหน้าอาคาร", en: "Park at the building" }, { th: "50 ม.", en: "50 m" }, 1),
        ],
      }),
    ],
    rideHail: rideHail("cmu-ride", 8, 15, 3, 80, 88),
    campus: campusSteps({ th: "ประตูหน้า", en: "Main gate" }, { th: "อาคารเรียนรวม", en: "Lecture building" }),
  },
];

// ปลายทางที่ไม่มีข้อมูลเตรียมไว้ใช้ขั้นตอนเดินในอาคารแบบทั่วไป
export const GENERIC_CAMPUS: CampusStep[] = campusSteps({ th: "ทางเข้า", en: "Entrance" }, { th: "อาคารปลายทาง", en: "Destination building" });
