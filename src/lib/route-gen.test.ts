// ทดสอบการค้นหาสถานที่และการวางแผนเส้นทาง — รัน: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { CURATED } from "./destinations.ts";
import { currentLocationPlace, haversineKm, nearestPlace, placeById, searchPlaces } from "./places.ts";
import { MAX_DAILY_KM, generateRoutes, planTrip, roadKm } from "./route-gen.ts";
import { ROUTES } from "./trip.ts";

const P = (id: string) => placeById(id)!;

test("haversine: สยาม ↔ หมอชิต ประมาณ 6.5 กม. (เส้นตรง)", () => {
  const km = haversineKm(P("siam"), P("mochit"));
  assert.ok(km > 6 && km < 7, String(km));
});

test("ค้นหาได้ทั้งไทยและอังกฤษ ไม่สนตัวพิมพ์", () => {
  assert.deepEqual(searchPlaces("เกษตร").map((p) => p.id), ["ku"]);
  assert.deepEqual(searchPlaces("chiang mai").map((p) => p.id), ["cmu", "maya"]);
  assert.equal(searchPlaces("").length > 10, true);
  assert.equal(searchPlaces("ไม่มีที่นี่แน่นอน").length, 0);
});

test("ตำแหน่งปัจจุบัน: หาเมืองจากสถานที่ที่ใกล้ที่สุด", () => {
  const nearSiam = currentLocationPlace(13.746, 100.534);
  assert.equal(nearSiam.city, "bkk");
  assert.equal(nearSiam.rail, true);
  assert.equal(nearestPlace(18.79, 98.99).place.city, "cnx");
});

test("คู่ที่เตรียมข้อมูลไว้ใช้ข้อมูลชุดนั้น (หอลาดพร้าว → SPU = ROUTES เดิม)", () => {
  assert.equal(planTrip(P("dorm-latphrao"), P("spu")).routes, ROUTES);
  assert.equal(CURATED.length, 4);
});

test("คู่อื่น: สร้างเส้นทางที่สมเหตุสมผล", () => {
  const routes = generateRoutes(P("mochit"), P("cu"));
  const modes = routes.map((r) => r.modes[0]);
  assert.deepEqual(modes, ["rail", "bus", "car", "motorbike", "bike"]);
  for (const r of routes) {
    const legs = r.legs.reduce((s, l) => s + l.minutes, 0);
    assert.equal(legs, r.minMinutes, `${r.id}: ไทม์ไลน์ต้องเท่ากับเวลาวันเร็ว`);
    assert.ok(r.maxMinutes > r.minMinutes, `${r.id}: ช่วงเวลาต้องมีความกว้าง`);
    assert.ok(r.reliability >= 45 && r.reliability <= 96, r.id);
  }
});

test("ไม่มีรถไฟฟ้าถ้าฝั่งใดฝั่งหนึ่งไม่ติดสถานี มอเตอร์ไซค์ยังไปได้แม้ไกล แต่จักรยานไม่เกิน 15 กม.", () => {
  const modes = generateRoutes(P("futurepark"), P("cu")).map((r) => r.modes[0]);
  assert.equal(modes.includes("rail"), false);
  assert.equal(modes.includes("motorbike"), true);
  assert.equal(modes.includes("bike"), false);
});

test("ข้ามเมือง (กรุงเทพฯ → เชียงใหม่) ไกลเกินการเดินทางประจำวัน", () => {
  assert.ok(roadKm(P("spu"), P("cmu")) > MAX_DAILY_KM);
  const plan = planTrip(P("spu"), P("cmu"));
  assert.equal(plan.tooFar, true);
  assert.equal(plan.routes.length, 0);
});
