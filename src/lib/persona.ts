// ภาษา + โหมดผู้ใช้ (นักศึกษา / คนทำงาน) — ตรรกะล้วน ไม่มี React → ทดสอบด้วย node:test ได้
// i18n.tsx (ฝั่ง React) import ไฟล์นี้ไปใช้อีกที

export type Lang = "th" | "en";
export type Persona = "student" | "worker";
export type Text = Record<Lang, string>;

// ---------- โหมดคนทำงาน: ตารางแทนคำ ----------
// แอปเดียวกัน แต่เปลี่ยน "คำ" ที่ผูกกับนักศึกษาเป็นของคนทำงาน (ทันเรียน → ทันงาน, หอ → บ้าน)
// ทำเป็นตารางที่เดียวแทนการใส่คำคนทำงานไว้ทุกจุด (~100 จุดใน 25 ไฟล์) → แก้คำที่นี่ที่เดียว ไม่ตกหล่น
// เรียงวลียาวก่อน: กัน "ม.ศรีปทุม" ไปแทนกลางวลี "ม.ศรีปทุม บางเขน" ก่อนวลีเต็มจะได้แทน
const WORK_TERMS: Record<Lang, [string, string][]> = {
  th: [
    ["นักศึกษา ม.ศรีปทุม ที่ออกจากแถวลาดพร้าวในช่วงเวลาใกล้กัน", "คนทำงานที่ออกจากแถวลาดพร้าวในช่วงเวลาใกล้กัน"],
    ["โหมดนักศึกษาแลกเปลี่ยน", "โหมดคนต่างชาติ / มาใหม่"],
    ["นักศึกษาแลกเปลี่ยน", "คนต่างชาติ / มาใหม่"],
    ["มหาวิทยาลัยศรีปทุม บางเขน", "ออฟฟิศ ย่านพหลโยธิน"],
    ["เดินเข้ามหาวิทยาลัย ประตู 1", "เดินเข้าอาคารสำนักงาน"],
    ["เวลาเข้าเรียนคาบแรก", "เวลาเข้างาน"],
    ["จากประตูถึงห้องเรียน", "จากล็อบบี้ถึงโต๊ะทำงาน"],
    ["รวมในมหาวิทยาลัย", "รวมในอาคาร"],
    ["ถึงมหาวิทยาลัย", "ถึงออฟฟิศ"],
    ["ม.ศรีปทุม บางเขน", "ออฟฟิศ พหลโยธิน"],
    ["ม.ศรีปทุม · ปี 2", "ฝ่ายออกแบบ · บริษัทตัวอย่าง"],
    ["ม.ศรีปทุม", "ออฟฟิศ"],
    ["DSG121", "ประชุมทีม"],
    ["ไปมหาลัย", "ไปทำงาน"],
    ["หอพัก", "คอนโด"],
    ["ออกจากหอ", "ออกจากบ้าน"],
    ["กลับหอ", "กลับบ้าน"],
    ["ถึงหอ", "ถึงบ้าน"],
    ["เผื่อเดินเข้าห้อง", "เผื่อเดินเข้าออฟฟิศ"],
    ["ห้องเรียน", "ที่ทำงาน"],
    ["ตารางเรียน", "ตารางงาน"],
    ["ทันเรียน", "ทันงาน"],
    ["เข้าเรียน", "เข้างาน"],
    ["คาบแรก", "นัดแรก"],
    ["ระหว่างคาบ", "ระหว่างประชุม"],
    ["โหมดวันสอบ", "โหมดวันสำคัญ"],
    ["วันนี้มีสอบ", "วันนี้มีนำเสนองาน"],
    ["วันสอบ", "วันสำคัญ"],
  ],
  en: [
    ["SPU students leaving from Lat Phrao around the same time", "Commuters leaving from Lat Phrao around the same time"],
    ["Exchange student mode", "Newcomer mode"],
    ["Exchange students", "Newcomers"],
    ["Sripatum University, Bang Khen", "Office, Phahonyothin"],
    ["Walk into campus, Gate 1", "Walk into the office building"],
    ["Dorm, Lat Phrao Soi 1", "Condo, Lat Phrao Soi 1"],
    ["Leave the dorm by", "Leave home by"],
    ["Leave the dorm", "Leave home"],
    ["Get to class without ", "Get to work without "],
    ["First class starts", "Work starts"],
    ["Buffer to reach the room", "Buffer to reach your desk"],
    ["Gate to classroom", "Lobby to desk"],
    ["Total on campus", "Total in the building"],
    ["Arrive on campus", "Arrive at the office"],
    ["SPU Bang Khen", "Office, Phahonyothin"],
    ["SPU · Year 2", "Design team · Example Co."],
    ["Class schedule", "Work schedule"],
    ["First class", "First meeting"],
    ["Exam today", "Big presentation today"],
    ["Exam mode", "Big-day mode"],
    ["Exam day", "Big day"],
    ["incl. exam", "incl. big day"],
    ["the dorm", "home"],
    ["Dorm", "Home"],
    ["SPU", "Office"],
    ["DSG121", "Team stand-up"],
    ["Class ", "Work "],
    ["class", "work"],
  ],
};

// แปลงข้อความเป็นของคนทำงาน (ใช้ split/join แทน replaceAll เพื่ออ่านง่ายและไม่ต้องห่วงอักขระพิเศษแบบ regex)
export function toWork(text: string, lang: Lang): string {
  let out = text;
  for (const [from, to] of WORK_TERMS[lang]) out = out.split(from).join(to);
  return out;
}

// ใช้ได้ทั้งใน component (ผ่าน useLang) และนอก component (เช่น toast ใน prototype)
export function localize(text: Text, lang: Lang, persona: Persona): string {
  return persona === "worker" ? toWork(text[lang], lang) : text[lang];
}

