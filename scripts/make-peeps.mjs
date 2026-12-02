// สร้างภาพคนลายเส้น (Open Peeps โดย Pablo Stanley, สัญญาอนุญาต CC0) เป็นไฟล์ SVG ใน public/peeps
// รันครั้งเดียวตอนอยากได้ภาพใหม่: npm run peeps
//
// ทำไมสร้างล่วงหน้าแทนสร้างในเบราว์เซอร์:
//   ไลบรารีสร้างภาพจะไม่ถูกส่งไปกับเว็บเลย ผู้ใช้โหลดแค่ไฟล์ SVG เล็ก ๆ → เปิดแอปเร็วขึ้น
import { createAvatar } from "@dicebear/core";
import * as openPeeps from "@dicebear/open-peeps";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/peeps/", import.meta.url);
mkdirSync(OUT, { recursive: true });

// ขาวดำแบบภาพอ้างอิง: ผิวและเสื้อเป็นขาว ผมเป็นดำ เหลือแค่ลายเส้น
const MONO = {
  skinColor: ["ffffff"],
  clothingColor: ["ffffff"],
  headContrastColor: ["15161c"],
  accessoriesProbability: 0,
  facialHairProbability: 0,
  maskProbability: 0,
};

// ชื่อไฟล์ → ลักษณะ (กำหนดเองทั้งหมด เพื่อให้ได้ภาพเดิมทุกครั้งที่รัน)
const PEEPS = {
  me: { head: ["afro"], face: ["smile"] },
  phum: { head: ["short2"], face: ["calm"] },
  mind: { head: ["long"], face: ["cute"] },
  ton: { head: ["flatTop"], face: ["smileBig"] },
  mom: { head: ["bun"], face: ["smile"] },
  prae: { head: ["bangs"], face: ["cheeky"] },
  "intro-1": { head: ["mohawk"], face: ["smile"] },
  "intro-2": { head: ["pomp"], face: ["driven"] },
  "intro-3": { head: ["hijab"], face: ["eatingHappy"] },
  // avatar 6 แบบให้ผู้ใช้เลือกในหน้าแก้ไขโปรไฟล์
  "avatar-1": { head: ["mediumBangs"], face: ["smileTeethGap"] },
  "avatar-2": { head: ["short4"], face: ["smile"] },
  "avatar-3": { head: ["bun2"], face: ["cute"] },
  "avatar-4": { head: ["twists"], face: ["calm"] },
  "avatar-5": { head: ["longCurly"], face: ["smileBig"] },
  "avatar-6": { head: ["hatBeanie"], face: ["cheeky"] },
};

for (const [name, look] of Object.entries(PEEPS)) {
  const svg = createAvatar(openPeeps, { seed: name, ...MONO, ...look }).toString();
  writeFileSync(new URL(`${name}.svg`, OUT), svg);
  console.log(`peeps/${name}.svg  ${(svg.length / 1024).toFixed(1)} KB`);
}
