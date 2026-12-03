// ข้อมูลตัวอย่างของฟีเจอร์เฟส 2–4 (ทั้งหมดสมมติขึ้นสำหรับต้นแบบ)
// แยกจาก trip.ts เพราะ trip.ts คือ "ตรรกะหลัก" ส่วนไฟล์นี้เป็นแค่ข้อมูลประกอบหน้าจอ

import type { Text } from "./i18n";

// ---------- ตารางเรียน (เฟส 2: ซิงก์ตารางเรียน, โหมดวันสอบ, ระหว่างคาบ, กลับบ้าน) ----------

export type ClassSession = {
  code: string;
  name: Text;
  start: string;
  end: string;
  room: Text;
  exam?: boolean;
};

export type SchoolDay = { id: string; label: Text; sessions: ClassSession[] };

export const WEEK: SchoolDay[] = [
  {
    id: "mon",
    label: { th: "จ.", en: "Mon" },
    sessions: [{ code: "GEN111", name: { th: "ภาษาอังกฤษเพื่อการสื่อสาร", en: "Communicative English" }, start: "10:00", end: "12:00", room: { th: "อาคาร 7", en: "Bldg 7" } }],
  },
  {
    id: "tue",
    label: { th: "อ.", en: "Tue" },
    sessions: [{ code: "DSG104", name: { th: "การวาดเส้นเพื่อการออกแบบ", en: "Drawing for Design" }, start: "13:00", end: "16:00", room: { th: "อาคาร 11", en: "Bldg 11" } }],
  },
  {
    id: "wed",
    label: { th: "พ.", en: "Wed" },
    sessions: [
      { code: "DSG121", name: { th: "Human-Centered Design", en: "Human-Centered Design" }, start: "09:00", end: "12:00", room: { th: "อาคาร 11 ห้อง 1104", en: "Bldg 11, Rm 1104" } },
      { code: "GEN111", name: { th: "ภาษาอังกฤษเพื่อการสื่อสาร", en: "Communicative English" }, start: "13:00", end: "16:00", room: { th: "อาคาร 7 ห้อง 702", en: "Bldg 7, Rm 702" } },
    ],
  },
  {
    id: "thu",
    label: { th: "พฤ.", en: "Thu" },
    sessions: [{ code: "DSG110", name: { th: "ประวัติศาสตร์การออกแบบ", en: "Design History" }, start: "09:00", end: "11:00", room: { th: "อาคาร 11", en: "Bldg 11" } }],
  },
  {
    id: "fri",
    label: { th: "ศ.", en: "Fri" },
    sessions: [
      { code: "DSG121", name: { th: "สอบกลางภาค Human-Centered Design", en: "Midterm: Human-Centered Design" }, start: "09:00", end: "11:00", room: { th: "อาคาร 11 ห้อง 1104", en: "Bldg 11, Rm 1104" }, exam: true },
    ],
  },
];

// ตารางของโหมดคนทำงาน: โครงเดียวกับตารางเรียน (ใช้หน้าจอเดิมได้เลย) แต่เป็นนัดประชุม
// "exam" = วันสำคัญที่สายไม่ได้ (นำเสนองานลูกค้า) → ใช้โหมดเผื่อเวลาเพิ่มแบบเดียวกับวันสอบ
export const WORK_WEEK: SchoolDay[] = [
  { id: "mon", label: { th: "จ.", en: "Mon" }, sessions: [{ code: "STAND-UP", name: { th: "ประชุมทีมประจำสัปดาห์", en: "Weekly team meeting" }, start: "09:30", end: "10:30", room: { th: "ห้องประชุม 3", en: "Meeting room 3" } }] },
  { id: "tue", label: { th: "อ.", en: "Tue" }, sessions: [{ code: "FOCUS", name: { th: "ทำงานที่ออฟฟิศ", en: "Office day" }, start: "09:00", end: "18:00", room: { th: "ชั้น 12", en: "Level 12" } }] },
  {
    id: "wed",
    label: { th: "พ.", en: "Wed" },
    sessions: [
      { code: "STAND-UP", name: { th: "ประชุมทีม", en: "Team stand-up" }, start: "09:00", end: "12:00", room: { th: "ห้องประชุม 3", en: "Meeting room 3" } },
      { code: "REVIEW", name: { th: "รีวิวงานออกแบบ", en: "Design review" }, start: "13:00", end: "16:00", room: { th: "ห้องประชุมใหญ่", en: "Main boardroom" } },
    ],
  },
  { id: "thu", label: { th: "พฤ.", en: "Thu" }, sessions: [{ code: "1:1", name: { th: "คุยกับหัวหน้า", en: "1:1 with manager" }, start: "10:00", end: "10:30", room: { th: "ชั้น 12", en: "Level 12" } }] },
  { id: "fri", label: { th: "ศ.", en: "Fri" }, sessions: [{ code: "CLIENT", name: { th: "นำเสนองานลูกค้า", en: "Client presentation" }, start: "09:00", end: "11:00", room: { th: "ห้องประชุมใหญ่", en: "Main boardroom" }, exam: true }] },
];

export const TODAY_ID = "wed";

// ระหว่างคาบ: ย้ายจากอาคาร 11 ไปอาคาร 7
export const BETWEEN_CLASSES = { walkMinutes: 6, from: { th: "อาคาร 11", en: "Bldg 11" } as Text, to: { th: "อาคาร 7", en: "Bldg 7" } as Text };

// ขากลับ: รอบสุดท้ายของแต่ละประเภท
export const LAST_SERVICES: { mode: "rail" | "bus"; label: Text; time: string }[] = [
  { mode: "rail", label: { th: "BTS รอบสุดท้ายจากบางบัว", en: "Last BTS from Bang Bua" }, time: "00:05" },
  { mode: "bus", label: { th: "รถเมล์สาย 39 คันสุดท้าย", en: "Last bus 39" }, time: "22:30" },
];

// ---------- รายงานจากผู้ใช้ / เหตุขัดข้อง (เฟส 2) ----------

export type ReportType = "accident" | "flood" | "crowded" | "breakdown";

export const REPORT_LABEL: Record<ReportType, Text> = {
  accident: { th: "อุบัติเหตุ", en: "Accident" },
  flood: { th: "น้ำท่วม", en: "Flooding" },
  crowded: { th: "สถานีแออัด", en: "Crowded station" },
  breakdown: { th: "รถเสีย / ล่าช้า", en: "Breakdown / delay" },
};

export type Report = { id: string; type: ReportType; place: Text; minutesAgo: number; confirms: number };

export const INITIAL_REPORTS: Report[] = [
  { id: "r1", type: "crowded", place: { th: "BTS ห้าแยกลาดพร้าว ชานชาลา 3", en: "Ha Yaek Lat Phrao BTS, platform 3" }, minutesAgo: 6, confirms: 14 },
  { id: "r2", type: "accident", place: { th: "แยกเกษตร ขาเข้าเมือง", en: "Kaset junction, inbound" }, minutesAgo: 11, confirms: 9 },
  { id: "r3", type: "flood", place: { th: "ซ.พหลโยธิน 48", en: "Phahonyothin Soi 48" }, minutesAgo: 22, confirms: 5 },
];

export const DISRUPTION = {
  title: { th: "BTS สายสุขุมวิท ล่าช้าประมาณ 5 นาที", en: "BTS Sukhumvit Line delayed ~5 min" } as Text,
  detail: { th: "ขบวนรถขัดข้องที่สถานีหมอชิต · อัปเดต 07:48", en: "Train fault at Mo Chit · updated 07:48" } as Text,
  extraMinutes: 5,
};

// ---------- ชุมชน (เฟส 3) ----------

export type CarpoolMatch = { id: string; name: Text; year: Text; depart: string; seats: number; share: number; overlap: number };

export const CARPOOL: CarpoolMatch[] = [
  { id: "c1", name: { th: "ภูมิ", en: "Phum" }, year: { th: "ปี 3 · ออกแบบ", en: "Y3 · Design" }, depart: "08:05", seats: 2, share: 25, overlap: 92 },
  { id: "c2", name: { th: "มายด์", en: "Mind" }, year: { th: "ปี 2 · นิเทศ", en: "Y2 · Comm Arts" }, depart: "08:10", seats: 1, share: 30, overlap: 85 },
  { id: "c3", name: { th: "ต้น", en: "Ton" }, year: { th: "ปี 4 · วิศวะ", en: "Y4 · Engineering" }, depart: "07:55", seats: 3, share: 20, overlap: 78 },
];

export const SHUTTLE = {
  line: { th: "รถรับส่งสายสีน้ำเงิน", en: "Blue shuttle line" } as Text,
  stops: [
    { th: "ประตู 1", en: "Gate 1" },
    { th: "อาคาร 11", en: "Bldg 11" },
    { th: "หอสมุด", en: "Library" },
    { th: "อาคาร 7", en: "Bldg 7" },
    { th: "ลานจอดรถ B", en: "Car Park B" },
  ] as Text[],
  busAfterStop: 0, // รถอยู่ระหว่างป้าย 0 กับ 1
  etaMinutes: 3,
  everyMinutes: 10,
};

export const GREEN = {
  points: 1240,
  co2MonthKg: 18.6,
  nextRewardAt: 1500,
  rewards: [
    { id: "g1", shop: { th: "คาเฟ่หน้าประตู 1", en: "Gate 1 Café" } as Text, reward: { th: "ลด 15 บาท", en: "15 THB off" } as Text, cost: 300 },
    { id: "g2", shop: { th: "ร้านถ่ายเอกสารอาคาร 7", en: "Bldg 7 Copy Shop" } as Text, reward: { th: "ถ่ายฟรี 20 แผ่น", en: "20 free copies" } as Text, cost: 500 },
    { id: "g3", shop: { th: "ร้านเช่าจักรยานบางบัว", en: "Bang Bua Bike Rental" } as Text, reward: { th: "เช่าฟรี 1 วัน", en: "1 free day" } as Text, cost: 1200 },
  ],
  faculties: [
    { name: { th: "วิศวกรรมศาสตร์", en: "Engineering" } as Text, kg: 412 },
    { name: { th: "ดิจิทัลมีเดีย", en: "Digital Media" } as Text, kg: 388 },
    { name: { th: "สถาปัตย์และออกแบบ", en: "Architecture & Design" } as Text, kg: 351 },
  ],
};

export const PARKING: { id: string; name: Text; kind: "car" | "motorbike" | "bike"; free: number; total: number; covered: boolean }[] = [
  { id: "p1", name: { th: "อาคารจอดรถ A", en: "Car Park A" }, kind: "car", free: 62, total: 400, covered: true },
  { id: "p2", name: { th: "ลานจอดรถ B", en: "Car Park B" }, kind: "car", free: 8, total: 120, covered: false },
  { id: "p3", name: { th: "ที่จอดมอเตอร์ไซค์ ประตู 3", en: "Motorbike parking, Gate 3" }, kind: "motorbike", free: 48, total: 220, covered: true },
  { id: "p4", name: { th: "ที่จอดมอเตอร์ไซค์ อาคาร 11", en: "Motorbike parking, Bldg 11" }, kind: "motorbike", free: 6, total: 90, covered: false },
  { id: "p5", name: { th: "ที่จอดจักรยาน ประตู 3", en: "Bike racks, Gate 3" }, kind: "bike", free: 12, total: 40, covered: true },
];

export const SAFETY_CONTACTS: { id: string; name: Text; relation: Text }[] = [
  { id: "s1", name: { th: "แม่", en: "Mom" }, relation: { th: "ครอบครัว", en: "Family" } },
  { id: "s2", name: { th: "แพร", en: "Prae" }, relation: { th: "เพื่อนร่วมห้อง", en: "Roommate" } },
];

// ---------- สรุปรายสัปดาห์ (ไอเดียใหม่) ----------

export const WEEK_SUMMARY = {
  onTime: [true, true, false, true, true],
  avgSpareMinutes: 9,
  lateBy: 4, // วันที่สาย สายกี่นาที
  paceFactor: -8, // เดินเร็วกว่าค่าเฉลี่ย 8%
  schoolDays: 20,
};

// ---------- ขยายสู่สากล (เฟส 4) ----------


export const EXCHANGE_GUIDE: { id: string; title: Text; body: Text }[] = [
  {
    id: "e1",
    title: { th: "ขึ้น BTS ครั้งแรก", en: "Riding the BTS" },
    body: {
      th: "ซื้อบัตรโดยสารเที่ยวเดียวที่ตู้ หรือใช้บัตรเครดิตแบบแตะจ่าย ค่าโดยสารคิดตามระยะทาง",
      en: "Buy a single-journey ticket at the machine or tap a contactless card. Fares depend on distance.",
    },
  },
  {
    id: "e2",
    title: { th: "รถเมล์ ขสมก.", en: "BMTA city buses" },
    body: {
      th: "จ่ายกับพนักงานบนรถ เตรียมเหรียญหรือแบงก์ย่อย รถแอร์และรถร้อนราคาต่างกัน",
      en: "Pay the conductor on board with small change. Air-conditioned buses cost more than fan buses.",
    },
  },
  {
    id: "e3",
    title: { th: "เบอร์ฉุกเฉิน", en: "Emergency numbers" },
    body: { th: "ตำรวจ 191 · ตำรวจท่องเที่ยว 1155 · การแพทย์ฉุกเฉิน 1669", en: "Police 191 · Tourist Police 1155 · Medical 1669" },
  },
];

// ---------- ผู้สนับสนุนบนแผนที่ (แบรนด์สมมติ ใช้ในต้นแบบเท่านั้น) ----------
// โฆษณาแบบกลมกลืน: อยู่ในเนื้อหา ไม่เด้งบังจอ ปิดได้ทันที และเสนอสิ่งที่ทำได้จริงระหว่างรอรถ
export const SPONSOR = {
  brand: { th: "คาเฟ่ลูเมน", en: "Lumen Café" } as Text,
  initial: "L",
  offer: { th: "กาแฟเย็นลด 10 บาท", en: "10 THB off iced coffee" } as Text,
  where: { th: "หน้าอาคาร 11 · เดิน 1 นาทีจากป้าย", en: "Outside Bldg 11 · 1 min walk from the stop" } as Text,
  why: { th: "ซื้อทันก่อนรถมา", en: "Back before the shuttle arrives" } as Text,
  validUntil: "10:00",
};
