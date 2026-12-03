// ผู้ช่วย AI แบบ mockup — ไม่ได้เรียก AI จริง
// คำตอบคำนวณจากข้อมูลในแอปด้วยฟังก์ชันเดียวกับหน้าจออื่น → ตัวเลขที่ "AI" ตอบตรงกับหน้าจอเสมอ
// วันทำจริงค่อยเปลี่ยนเป็นเรียกโมเดลภาษา (เช่น Claude) โดยส่งข้อมูลชุดเดียวกันนี้ไปเป็นบริบท

import type { Text } from "./i18n";
import { WEEK_SUMMARY } from "./sample-data";
import { EXAM_EXTRA_BUFFER, applyConditions, leaveBy, toClock, wakeAt, type Route } from "./trip";

export type QuestionId = "rain" | "cheapest" | "summary" | "exam";

export const SUGGESTIONS: { id: QuestionId; text: Text }[] = [
  { id: "rain", text: { th: "ถ้าพรุ่งนี้ฝนตก ควรออกกี่โมง?", en: "If it rains tomorrow, when should I leave?" } },
  { id: "cheapest", text: { th: "ทางไหนถูกสุดที่ยังทันเรียน?", en: "What's the cheapest way that's still on time?" } },
  { id: "exam", text: { th: "ศุกร์นี้สอบ ต้องตื่นกี่โมง?", en: "Exam on Friday — when do I wake up?" } },
  { id: "summary", text: { th: "สรุปการเดินทางสัปดาห์นี้", en: "Summarise my week" } },
];

export type AssistantContext = {
  routes: Route[];
  current: Route;
  classStart: string;
  buffer: number;
  prepMinutes: number;
};

// เดาว่าผู้ใช้พิมพ์ถามเรื่องอะไร จากคำสำคัญ (ของจริงจะให้โมเดลภาษาตีความแทน)
export function matchQuestion(input: string): QuestionId | null {
  const text = input.toLowerCase();
  if (/ฝน|rain|น้ำท่วม|flood/.test(text)) return "rain";
  if (/ถูก|ประหยัด|cheap|cost|ราคา/.test(text)) return "cheapest";
  if (/สอบ|exam|ตื่น|wake/.test(text)) return "exam";
  if (/สรุป|สัปดาห์|summary|week/.test(text)) return "summary";
  return null;
}

export function answer(id: QuestionId | null, ctx: AssistantContext): Text {
  switch (id) {
    case "rain": {
      const wet = ctx.routes.map((r) => applyConditions(r, { rain: true }));
      // วันฝนตกเลือกทางที่น่าเชื่อถือที่สุดหลังปรับแล้ว
      const best = [...wet].sort((a, b) => b.reliability - a.reliability)[0];
      const leave = toClock(leaveBy(ctx.classStart, best, ctx.buffer));
      return {
        th: `วันฝนตกแนะนำ ${best.title.th} ครับ ใช้เวลา ${best.minMinutes}–${best.maxMinutes} นาที ควรออกภายใน ${leave} โอกาสทันเรียนประมาณ ${best.reliability}% ส่วนมอเตอร์ไซค์และจักรยานไม่แนะนำ`,
        en: `On a rainy day take ${best.title.en}: ${best.minMinutes}–${best.maxMinutes} min. Leave by ${leave} for about ${best.reliability}% on-time odds. Skip the motorbike and bike.`,
      };
    }
    case "cheapest": {
      // "ยังทัน" = โอกาสทันเรียน 90% ขึ้นไป แล้วเลือกที่ถูกที่สุดในกลุ่มนั้น
      const safe = ctx.routes.filter((r) => r.reliability >= 90).sort((a, b) => a.costBaht - b.costBaht);
      const pick = safe[0] ?? ctx.current;
      const leave = toClock(leaveBy(ctx.classStart, pick, ctx.buffer));
      const price = pick.costBaht === 0 ? { th: "ฟรี", en: "free" } : { th: `${pick.costBaht} บาท`, en: `${pick.costBaht} THB` };
      return {
        th: `${pick.title.th} ครับ ค่าใช้จ่าย ${price.th} และทันเรียน ${pick.reliability}% ถ้าออกภายใน ${leave}`,
        en: `${pick.title.en} — ${price.en}, ${pick.reliability}% on time if you leave by ${leave}.`,
      };
    }
    case "exam": {
      const leave = leaveBy("09:00", ctx.current, ctx.buffer + EXAM_EXTRA_BUFFER);
      const wake = toClock(wakeAt(leave, ctx.prepMinutes));
      return {
        th: `สอบ 09:00 ผมเผื่อเวลาเพิ่ม ${EXAM_EXTRA_BUFFER} นาทีให้แล้ว ควรออก ${toClock(leave)} และตื่น ${wake} (เตรียมตัว ${ctx.prepMinutes} นาที) จะเตือนอีกครั้งคืนวันพฤหัส 21:00 ครับ`,
        en: `For a 09:00 exam I've added ${EXAM_EXTRA_BUFFER} extra minutes. Leave at ${toClock(leave)}, wake at ${wake} (${ctx.prepMinutes} min to get ready). I'll remind you Thursday at 21:00.`,
      };
    }
    case "summary": {
      const onTime = WEEK_SUMMARY.onTime.filter(Boolean).length;
      return {
        th: `สัปดาห์นี้ทันเรียน ${onTime} จาก ${WEEK_SUMMARY.onTime.length} วัน สายวันพุธ ${WEEK_SUMMARY.lateBy} นาทีเพราะฝนตก ลองเปิดโหมดวันฝนตกไว้ แอปจะเผื่อเวลาให้เอง`,
        en: `You were on time ${onTime} of ${WEEK_SUMMARY.onTime.length} days, ${WEEK_SUMMARY.lateBy} min late on Wednesday due to rain. Turn on rain mode and I'll add time for you.`,
      };
    }
    default:
      return {
        th: "ในต้นแบบนี้ ผมตอบได้เรื่องฝนตก เส้นทางที่ถูกที่สุด วันสอบ และสรุปรายสัปดาห์ ลองเลือกคำถามด้านล่างได้เลยครับ",
        en: "In this prototype I can help with rain, the cheapest route, exam days and your weekly summary. Try a question below.",
      };
  }
}
