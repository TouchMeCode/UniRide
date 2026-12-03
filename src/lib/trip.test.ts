// ทดสอบตรรกะคำนวณเวลา ด้วยตัวทดสอบที่มากับ Node (node:test) ไม่ต้องลงไลบรารีเพิ่ม
// รัน: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EXAM_EXTRA_BUFFER,
  RIDE_HAIL,
  ROUTES,
  alertAt,
  applyConditions,
  co2SavedVsCar,
  confidenceLevel,
  leaveBy,
  monthlyCost,
  planB,
  rankRoutes,
  toClock,
  toMinutes,
  wakeAt,
} from "./trip.ts";

const byId = (id: string) => ROUTES.find((r) => r.id === id)!;
const bts = byId("bts-walk");

test("แปลงเวลาไป-กลับระหว่าง HH:MM กับนาที", () => {
  assert.equal(toMinutes("08:14"), 494);
  assert.equal(toClock(494), "08:14");
  assert.equal(toClock(toMinutes("00:05")), "00:05");
});

test("เวลาก่อนเที่ยงคืนไม่ติดลบ", () => {
  assert.equal(toClock(toMinutes("00:20") - 36), "23:44");
});

test("เวลาออก = เข้าเรียน − เวลาเดินทางกรณีช้า − เวลาเผื่อ", () => {
  assert.equal(toClock(leaveBy("09:00", bts, 10)), "08:14");
  assert.equal(toClock(leaveBy("09:00", bts, 10 + EXAM_EXTRA_BUFFER)), "07:59");
});

test("เวลาแจ้งเตือนและเวลาตื่น นับย้อนจากเวลาออก", () => {
  const leave = leaveBy("09:00", bts, 10);
  assert.equal(toClock(alertAt(leave, 10)), "08:04");
  assert.equal(toClock(wakeAt(leave, 45)), "07:29");
});

test("ระดับความมั่นใจแบ่งที่ 90 และ 70", () => {
  assert.equal(confidenceLevel(90), "ok");
  assert.equal(confidenceLevel(89), "warn");
  assert.equal(confidenceLevel(70), "warn");
  assert.equal(confidenceLevel(69), "risk");
});

test("เรียงได้ 3 แบบ และไม่แก้ array เดิม", () => {
  const before = ROUTES.map((r) => r.id).join();
  assert.deepEqual(rankRoutes(ROUTES).map((r) => r.id), ["bike", "bts-walk", "motorbike", "bus-walk", "car"]);
  assert.deepEqual(rankRoutes(ROUTES, "time").map((r) => r.id), ["motorbike", "bts-walk", "bike", "car", "bus-walk"]);
  assert.deepEqual(rankRoutes(ROUTES, "cost").map((r) => r.id), ["bike", "motorbike", "bus-walk", "bts-walk", "car"]);
  assert.equal(ROUTES.map((r) => r.id).join(), before);
});

test("ฝนตก: มอเตอร์ไซค์และจักรยานกระทบหนักสุด รถไฟฟ้ากระทบน้อยสุด และไม่แก้ข้อมูลต้นฉบับ", () => {
  const wetMoto = applyConditions(byId("motorbike"), { rain: true });
  const wetBts = applyConditions(bts, { rain: true });
  assert.equal(wetMoto.reliability, 58); // 88 − 30
  assert.equal(wetMoto.maxMinutes, 40); // 30 + 10
  const wetBike = applyConditions(byId("bike"), { rain: true });
  assert.equal(wetBike.reliability, 56); // 96 − 40: จากนิ่งที่สุดกลายเป็นเสี่ยงที่สุด
  assert.equal(wetBike.maxMinutes, 50); // 42 + 8
  assert.equal(wetBts.reliability, 92);
  assert.equal(wetBts.maxMinutes, 39);
  assert.equal(byId("motorbike").reliability, 88); // ต้นฉบับไม่เปลี่ยน
});

test("รถไฟฟ้าขัดข้อง: กระทบเฉพาะเส้นทางที่ใช้รถไฟฟ้า", () => {
  assert.equal(applyConditions(bts, { rain: false, railDelay: 5 }).maxMinutes, 41);
  const car = byId("car");
  assert.equal(applyConditions(car, { rain: false, railDelay: 5 }), car); // ไม่กระทบ = คืนตัวเดิม
});

test("แผนสำรอง: ออก 08:24 แล้วบอกสถานะถูกต้อง เรียงจากทันไปสาย", () => {
  const options = planB(toMinutes("08:24"), "09:00", [...ROUTES, RIDE_HAIL]);
  const status = Object.fromEntries(options.map((o) => [o.route.id, o.status]));
  assert.equal(status["bts-walk"], "on-time"); // 08:24 + 36 = 09:00 พอดี
  assert.equal(status["ride-hail"], "on-time"); // 08:24 + 30 = 08:54
  assert.equal(status["car"], "maybe"); // 08:46–09:12
  assert.equal(status["bus-walk"], "maybe"); // 08:59–09:19
  assert.equal(status["motorbike"], "on-time"); // 08:24 + 30 = 08:54
  assert.equal(status["bike"], "late"); // เร็วสุด 08:24 + 37 = 09:01 ก็ยังเลย 09:00
  assert.deepEqual(
    options.map((o) => o.status),
    [...options.map((o) => o.status)].sort((a, b) => ["on-time", "maybe", "late"].indexOf(a) - ["on-time", "maybe", "late"].indexOf(b)),
  );
});

test("ค่าเดินทางต่อเดือนและคาร์บอนที่ลดได้", () => {
  assert.equal(monthlyCost(bts, 20), 1760); // 44 × 2 × 20
  assert.equal(co2SavedVsCar(bts), 1120);
  assert.equal(co2SavedVsCar(byId("car")), 0);
});

test("ข้อมูลตัวอย่าง: ผลรวมเวลาแต่ละช่วงต้องอยู่ในช่วงเวลาเดินทาง", () => {
  for (const r of ROUTES) {
    const total = r.legs.reduce((sum, leg) => sum + leg.minutes, 0);
    assert.ok(total >= r.minMinutes && total <= r.maxMinutes, `${r.id}: ${total} ไม่อยู่ใน ${r.minMinutes}–${r.maxMinutes}`);
  }
});
