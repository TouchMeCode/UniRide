// ทดสอบตารางแทนคำของโหมดคนทำงาน — รัน: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { localize, toWork } from "./persona.ts";

test("นักศึกษา: ข้อความไม่เปลี่ยน", () => {
  assert.equal(localize({ th: "ควรออกจากหอภายใน", en: "Leave the dorm by" }, "th", "student"), "ควรออกจากหอภายใน");
});

test("คนทำงาน: เปลี่ยนคำที่ผูกกับนักศึกษา ทั้งไทยและอังกฤษ", () => {
  assert.equal(toWork("ควรออกจากหอภายใน", "th"), "ควรออกจากบ้านภายใน");
  assert.equal(toWork("ทันเรียน 94%", "th"), "ทันงาน 94%");
  assert.equal(toWork("Leave the dorm by", "en"), "Leave home by");
  assert.equal(toWork("First class starts", "en"), "Work starts");
});

test("วลียาวถูกแทนก่อนวลีสั้น (ไม่ตัดกลางวลี)", () => {
  assert.equal(toWork("ม.ศรีปทุม บางเขน", "th"), "ออฟฟิศ พหลโยธิน");
  assert.equal(toWork("มหาวิทยาลัยศรีปทุม บางเขน", "th"), "ออฟฟิศ ย่านพหลโยธิน");
  assert.equal(toWork("SPU students leaving from Lat Phrao around the same time", "en"), "Commuters leaving from Lat Phrao around the same time");
});

test("คำที่ไม่อยู่ในตารางไม่ถูกแตะ", () => {
  assert.equal(toWork("หอสมุด", "th"), "หอสมุด");
  assert.equal(toWork("Library", "en"), "Library");
});
