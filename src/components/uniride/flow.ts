// ลำดับหน้าจอของเดโม + โน้ตสำหรับคนพรีเซนต์ (สองภาษา)
// แยกเป็นข้อมูลล้วน: อยากแก้คำพูดในสไลด์ ไม่ต้องไปแตะโค้ดหน้าจอ

import type { Text } from "@/lib/i18n";

export type ScreenId =
  // เฟส 1
  | "login"
  | "signup"
  | "intro-1"
  | "intro-2"
  | "intro-3"
  | "home"
  | "search"
  | "route"
  | "alert"
  | "saved"
  | "profile"
  // เฟส 2
  | "schedule"
  | "inbox"
  | "report"
  | "plan-b"
  | "widget"
  | "assistant"
  // เฟส 3
  | "community"
  | "carpool"
  | "shuttle"
  | "green"
  | "safety"
  | "parking"
  | "insights"
  // เฟส 4
  | "consent"
  | "exchange"
  | "settings";

export type AlertSettings = {
  classStart: string; // "09:00"
  buffer: number; // นาทีที่เผื่อเดินเข้าห้อง
  remindBefore: number; // เตือนก่อนเวลาออกกี่นาที
  trafficAlerts: boolean;
  enabled: boolean;
  wakeAlarm: boolean; // ตั้งนาฬิกาปลุกย้อนจากเวลาออก
  prepMinutes: number; // เวลาเตรียมตัวก่อนออก
  lineEnabled: boolean; // ส่งแจ้งเตือนเข้า LINE ด้วย (mockup)
  lineConnected: boolean; // เพิ่มเพื่อน LINE OA แล้ว (mockup)
};

// สถานการณ์จำลองที่คนพรีเซนต์เปิด/ปิดได้ เพื่อโชว์ว่าแอปตอบสนองอย่างไร
export type Simulation = {
  rain: boolean;
  disruption: boolean;
  exam: boolean;
  offline: boolean;
};

export type Phase = 1 | 2 | 3 | 4;

export type ScreenNote = {
  id: ScreenId;
  phase: Phase;
  label: Text; // ชื่อสั้นในรายการด้านขวา
  problem: Text;
  decisions: Text[];
  isNew?: boolean; // ไอเดียใหม่ที่ไม่มีในเอกสาร BMC เดิม
};

export const PHASE_NAME: Record<Phase, Text> = {
  1: { th: "เฟส 1 · MVP", en: "Phase 1 · MVP" },
  2: { th: "เฟส 2 · ความแม่นยำ", en: "Phase 2 · Accuracy" },
  3: { th: "เฟส 3 · ชุมชนและผลกระทบ", en: "Phase 3 · Community & impact" },
  4: { th: "เฟส 4 · ขยายสู่สากล", en: "Phase 4 · Going global" },
};

export const FLOW: ScreenNote[] = [
  // ---------- เฟส 1 ----------
  {
    id: "login",
    phase: 1,
    label: { th: "เข้าสู่ระบบ", en: "Sign in" },
    problem: { th: "ผู้ใช้ใหม่ต้องเริ่มใช้งานได้เร็ว ไม่ต้องกรอกเยอะ", en: "New users should get started fast with little typing" },
    decisions: [
      { th: "รองรับอีเมล เบอร์โทร และบัญชี Google ตามช่องทางใน BMC", en: "Email, phone or Google account, as in the BMC channels" },
      { th: "ช่องกรอกมีชื่อกำกับถาวร ไม่ใช้ placeholder แทน label", en: "Fields keep visible labels instead of placeholder-only labels" },
    ],
  },
  {
    id: "signup",
    phase: 1,
    label: { th: "สมัครสมาชิก", en: "Create account" },
    problem: { th: "ผู้ใช้ใหม่ต้องสมัครได้เร็ว และรู้ว่าข้อมูลไหนจำเป็น", en: "New users need a quick sign-up that shows what is required" },
    decisions: [
      { th: "บอกข้อผิดพลาดใต้ช่องที่ผิดทันที ไม่รวมไว้บนสุด", en: "Errors appear right under the field, not in a list at the top" },
      { th: "ยืนยันรหัสผ่านอีกครั้ง กันพิมพ์ผิดเพราะช่องรหัสผ่านซ่อนตัวอักษร", en: "Confirm password catches typos hidden by the masked field" },
      { th: "ลิงก์นโยบายความเป็นส่วนตัวเปิดเป็นแผ่นในหน้าเดิม ข้อมูลที่กรอกไม่หาย", en: "The privacy policy opens in a sheet so typed details are kept" },
      { th: "เลือกมหาวิทยาลัยตอนสมัคร → หน้าหลักพร้อมใช้ทันที", en: "Pick your university at sign-up so Home is ready right away" },
    ],
  },
  {
    id: "intro-1",
    phase: 1,
    label: { th: "แนะนำ 1 · เวลา", en: "Intro 1 · Time" },
    problem: { th: "นักศึกษาคาดเดาเวลาเดินทางไม่ได้ เพราะรถติดและสถานการณ์เปลี่ยนตลอด", en: "Students can't predict travel time because traffic keeps changing" },
    decisions: [
      { th: "ภาพคนลายเส้นขาวดำ + คำสำคัญเน้นสีฟ้าคำเดียว ให้อ่านจบในสามวินาที", en: "Line-art people + one blue keyword, readable in three seconds" },
      { th: "มีปุ่ม \"ข้าม\" ทุกหน้า คนที่รีบไม่ต้องอ่านจนจบ", en: "A Skip button on every page for people in a hurry" },
    ],
  },
  {
    id: "intro-2",
    phase: 1,
    label: { th: "แนะนำ 2 · เส้นทาง", en: "Intro 2 · Routes" },
    problem: { th: "แต่ละวันต้องเลือกระหว่างรถเมล์ รถไฟฟ้า รถส่วนตัว มอเตอร์ไซค์ จักรยาน", en: "Each day means choosing between bus, rail, car, motorbike and bike" },
    decisions: [{ th: "ไอคอนสีเดียวทั้งแอป แยกประเภทด้วยรูปไอคอน ไม่ใช้หลายสี", en: "One icon colour app-wide; modes differ by shape, not colour" }],
  },
  {
    id: "intro-3",
    phase: 1,
    label: { th: "แนะนำ 3 · แจ้งเตือน", en: "Intro 3 · Alerts" },
    problem: { th: "รู้เวลาแล้วก็ยังลืมดูนาฬิกาได้", en: "Knowing the time doesn't stop you forgetting to check it" },
    decisions: [{ th: "บอกก่อนว่าการแจ้งเตือนหน้าตาแบบไหน ก่อนขออนุญาตจริง", en: "Show what alerts look like before asking for permission" }],
  },
  {
    id: "home",
    phase: 1,
    label: { th: "หน้าหลัก", en: "Home" },
    problem: { th: "ตอนเช้าผู้ใช้อยากรู้เรื่องเดียว: ต้องออกกี่โมงถึงจะทัน", en: "In the morning users want one answer: when do I leave?" },
    decisions: [
      { th: "ตัวเลขใหญ่สุดคือเวลาที่ต้องออก ไม่ใช่ระยะเวลาเดินทาง", en: "The biggest number is the time to leave, not trip length" },
      { th: "เวลาเป็นช่วง (28–36 นาที) พร้อมโอกาสทันเรียน แทนตัวเลขเดียวที่ดูแน่นอนเกินจริง", en: "A range (28–36 min) with on-time odds, not one falsely precise number" },
      { th: "เรียงตามโอกาสทันเรียนก่อนความเร็ว และเปลี่ยนเป็นเรียงตามเวลาหรือราคาได้", en: "Sorted by on-time odds first; switchable to time or price" },
    ],
  },
  {
    id: "search",
    phase: 1,
    label: { th: "ค้นหาจุดเริ่ม-ปลายทาง", en: "Search start & destination" },
    problem: { th: "ทุกคนไม่ได้เริ่มจากหอเดิมหรือไปมหาวิทยาลัยเดิมทุกวัน", en: "Not everyone starts from the same place or goes to the same campus" },
    decisions: [
      { th: "เปิดแอปครั้งแรกถามก่อนว่าจะใช้ตำแหน่งปัจจุบันไหม อธิบายเหตุผลก่อนให้เบราว์เซอร์ขออนุญาต", en: "First launch explains why before the browser asks for location" },
      { th: "ไม่อยากแชร์ตำแหน่งก็เลือกจุดเริ่มเองได้ ค้นหาได้ทั้งไทยและอังกฤษ", en: "Prefer not to share? Pick a start point; search works in Thai and English" },
      { th: "คู่ที่ไม่มีข้อมูลเตรียมไว้ ประมาณเวลาจากระยะทางจริงระหว่างพิกัด", en: "Unprepared pairs are estimated from the real distance between coordinates" },
    ],
  },
  {
    id: "route",
    phase: 1,
    label: { th: "เส้นทาง + แผนที่ 3D", en: "Route + 3D map" },
    problem: { th: "นักศึกษาใหม่และคนที่ต่อรถหลายสายไม่คุ้นเส้นทาง", en: "New students and multi-transfer riders don't know the way" },
    decisions: [
      { th: "แผนที่เอียง 3D มีตึกยกสูง เห็นจุดสังเกตเหมือนมองจริง สลับเป็น 2D ได้", en: "Tilted 3D map with buildings as landmarks; can switch to 2D" },
      { th: "ผังตึก 3D บอกเวลาเดินจากประตูถึงห้อง รวมเวลารอลิฟต์", en: "3D building view shows gate-to-room time including the lift wait" },
      { th: "ส่ง ETA ให้เพื่อนได้ในการกดครั้งเดียว (เฟส 2)", en: "One-tap ETA sharing (Phase 2)" },
    ],
  },
  {
    id: "alert",
    phase: 1,
    label: { th: "ตั้งแจ้งเตือน + ปลุก", en: "Alerts + alarm" },
    problem: { th: "ผู้ใช้ต้องเชื่อได้ว่าเวลาที่แอปเตือนมีที่มาที่ไป", en: "Users must trust where the alert time comes from" },
    decisions: [
      { th: "แสดงสูตร: เข้าเรียน − เดินทางกรณีช้า − เผื่อ = เวลาออก", en: "Shows the formula: class − slow-case trip − buffer = leave time" },
      { th: "ไอเดียใหม่: ตั้งนาฬิกาปลุกย้อนจากเวลาออก เพราะคนสายส่วนใหญ่สายตั้งแต่ตื่น", en: "New: set the wake-up alarm backwards from leave time" },
      { th: "แจ้งเตือนเข้า LINE ได้ผ่าน LINE Official Account ตามช่องทางใน BMC (ต้นแบบนี้เป็น mockup)", en: "Alerts can also go to LINE via the LINE Official Account listed in the BMC (mockup here)" },
    ],
  },
  {
    id: "saved",
    phase: 1,
    label: { th: "เส้นทางโปรด", en: "Saved routes" },
    problem: { th: "คนที่เดินทางเส้นเดิมทุกวันไม่อยากค้นใหม่ทุกเช้า", en: "Daily commuters don't want to search every morning" },
    decisions: [{ th: "แต่ละรายการบอกช่วงเวลาและโอกาสทันเรียนของวันนี้เลย", en: "Each item shows today's range and on-time odds" }],
  },
  {
    id: "profile",
    phase: 1,
    label: { th: "ฉัน", en: "Me" },
    problem: { th: "ต้นทาง การตั้งค่า และฟีเจอร์รองต้องหาเจอในที่เดียว", en: "Origin, settings and secondary features in one place" },
    decisions: [{ th: "ฟีเจอร์ที่ใช้นาน ๆ ครั้งอยู่ที่นี่ ไม่แย่งที่หน้าหลัก", en: "Occasional features live here, not on Home" }],
  },
  // ---------- เฟส 2 ----------
  {
    id: "schedule",
    phase: 2,
    label: { th: "ตารางเรียน", en: "Class schedule" },
    problem: { th: "วันเรียนแต่ละวันเริ่มไม่เท่ากัน ต้องคิดเวลาออกใหม่ทุกวัน", en: "Every day starts at a different time" },
    decisions: [
      { th: "ซิงก์ Google Calendar แล้วคำนวณเวลาออกให้ทุกคาบ", en: "Sync Google Calendar and compute leave time for every class" },
      { th: "ไอเดียใหม่: เวลาย้ายตึกระหว่างคาบ และรอบรถสุดท้ายขากลับ", en: "New: walking time between classes and last trips home" },
      { th: "ไอเดียใหม่: โหมดวันสอบ เผื่อเวลาเพิ่ม 15 นาทีอัตโนมัติ", en: "New: exam mode adds 15 minutes automatically" },
    ],
  },
  {
    id: "inbox",
    phase: 2,
    label: { th: "แจ้งเหตุขัดข้อง", en: "Service alerts" },
    problem: { th: "รถไฟฟ้าขัดข้องหรือรถติดหนัก ผู้ใช้รู้ตัวช้าเกินไป", en: "Users learn about delays too late" },
    decisions: [
      { th: "รวมทุกสถานการณ์ไว้ที่นี่ หน้าหลักเหลือแค่ตัวเลขบนกระดิ่ง ไม่รก", en: "All notices live here; Home only shows a count on the bell" },
      { th: "สีแดงใช้เฉพาะเรื่องด่วน คนจะได้ไม่ชินจนเพิกเฉย", en: "Red is reserved for urgent items so it keeps its meaning" },
    ],
  },
  {
    id: "report",
    phase: 2,
    label: { th: "รายงานจราจร", en: "Report traffic" },
    problem: { th: "ข้อมูลทางการไม่รู้ว่าน้ำท่วมซอยไหน สถานีไหนแน่น", en: "Official feeds miss flooded lanes and packed platforms" },
    decisions: [{ th: "กดรายงานได้ใน 2 ครั้ง และให้คนอื่นกดยืนยันเพื่อกันข่าวปลอม", en: "Report in two taps; others confirm to filter false reports" }],
  },
  {
    id: "plan-b",
    phase: 2,
    label: { th: "แผนสำรองเมื่อออกช้า", en: "Running late" },
    problem: { th: "แอปช่วยแค่ก่อนออก ไม่ได้ช่วยตอนพลาดไปแล้ว", en: "Apps help before you leave, not once you're already late" },
    decisions: [
      { th: "ไอเดียใหม่: เลือกเวลาที่ออกได้จริง แล้วบอกว่าทางไหนยังทัน", en: "New: pick when you can actually leave and see what still makes it" },
      { th: "ปุ่มเรียกรถทันที เชื่อมกับไอเดียธุรกิจกับแพลตฟอร์มเรียกรถ", en: "Instant ride-hailing, linked to the ride-hailing business idea" },
    ],
    isNew: true,
  },
  {
    id: "widget",
    phase: 2,
    label: { th: "Widget หน้าจอล็อก", en: "Lock-screen widget" },
    problem: { th: "ตอนเช้าที่รีบ ไม่มีใครอยากเปิดแอป", en: "Nobody wants to open an app in a rushed morning" },
    decisions: [{ th: "ไอเดียใหม่: นับถอยหลังเวลาออกบนหน้าจอล็อก", en: "New: leave-time countdown on the lock screen" }],
    isNew: true,
  },
  {
    id: "assistant",
    phase: 2,
    label: { th: "ผู้ช่วย AI", en: "AI assistant" },
    problem: { th: "บางคำถามตอบด้วยปุ่มยาก เช่น \"ถ้าฝนตกพรุ่งนี้ต้องออกกี่โมง\"", en: "Some questions don't fit a button, like \"what if it rains tomorrow?\"" },
    decisions: [
      { th: "ไอเดียใหม่: ถามเป็นภาษาธรรมดาได้ มีคำถามแนะนำให้กดได้เลย", en: "New: ask in plain words, with one-tap suggested questions" },
      { th: "ต้นแบบนี้เป็นคำตอบจำลอง แต่คำนวณจากสูตรเดียวกับทั้งแอป ตัวเลขจึงตรงกันเสมอ", en: "Mock answers here, but computed with the app's own formulas so numbers always match" },
    ],
    isNew: true,
  },
  // ---------- เฟส 3 ----------
  {
    id: "community",
    phase: 3,
    label: { th: "ชุมชน", en: "Community" },
    problem: { th: "การเดินทางคนเดียวแพงและเครียด", en: "Commuting alone is costly and stressful" },
    decisions: [{ th: "รวมฟีเจอร์ที่ทำร่วมกับคนอื่นไว้ในแท็บเดียว", en: "Everything shared with others lives in one tab" }],
  },
  {
    id: "carpool",
    phase: 3,
    label: { th: "หาเพื่อนร่วมทาง", en: "Carpool" },
    problem: { th: "หลายคนไปทางเดียวกัน แต่ไม่รู้จักกัน", en: "Many go the same way but don't know each other" },
    decisions: [{ th: "จับคู่ด้วย % เส้นทางที่ทับกัน และแสดงค่าใช้จ่ายต่อคนชัดเจน", en: "Matched by route overlap, with a clear per-person cost" }],
  },
  {
    id: "shuttle",
    phase: 3,
    label: { th: "รถรับส่งในมหาวิทยาลัย", en: "Campus shuttle" },
    problem: { th: "ไม่รู้ว่ารถรับส่งอยู่ไหน ต้องยืนรอนาน", en: "Nobody knows where the shuttle is" },
    decisions: [
      { th: "แผนที่สดตอนรอรถ ตัวรถมีโลโก้สปอนเซอร์เล็ก ๆ = โฆษณาที่กลมกลืน ไม่บังข้อมูล", en: "Live map while waiting; a small sponsor logo on the shuttle blends in" },
      { th: "การ์ดผู้สนับสนุนอยู่ในเนื้อหา ไม่เด้งบังจอ ไม่ต้องรอนับถอยหลัง ปิดได้ทันที และไม่โผล่ตอนมีเรื่องด่วน", en: "Sponsored card sits in the page: no pop-up, no countdown, closes instantly, hidden when something is urgent" },
      { th: "เสนอสิ่งที่ทำได้จริงระหว่างรอ (เดิน 1 นาที ทันก่อนรถมา) คนจึงสนใจเอง", en: "Offers something doable while waiting, so people choose to tap it" },
    ],
  },
  {
    id: "green",
    phase: 3,
    label: { th: "แต้มเดินทางสีเขียว", en: "Green points" },
    problem: { th: "อยากให้คนเลือกขนส่งสาธารณะ แต่ไม่มีแรงจูงใจ", en: "No incentive to choose public transport" },
    decisions: [{ th: "แต้มแลกส่วนลดร้านรอบมหาวิทยาลัย + อันดับคณะ (เชื่อมไอเดียธุรกิจ ESG)", en: "Points for local discounts + faculty ranking (ESG idea)" }],
  },
  {
    id: "safety",
    phase: 3,
    label: { th: "โหมดปลอดภัย", en: "Safety mode" },
    problem: { th: "กลับดึกแล้วไม่มั่นใจความปลอดภัย", en: "Going home late feels unsafe" },
    decisions: [{ th: "แชร์ตำแหน่งกับคนที่เลือกเอง หยุดแชร์อัตโนมัติเมื่อถึงที่หมาย", en: "Share location with chosen people; stops on arrival" }],
  },
  {
    id: "parking",
    phase: 3,
    label: { th: "ที่จอดรถ/มอเตอร์ไซค์/จักรยาน", en: "Parking" },
    problem: { th: "ขับรถมาแล้ววนหาที่จอดจนสาย", en: "Drivers circle for parking and end up late" },
    decisions: [{ th: "แถบเหลือช่องว่าง + คำบอกระดับ ไม่ใช้สีอย่างเดียว", en: "Availability bar plus words, not colour alone" }],
  },
  {
    id: "insights",
    phase: 3,
    label: { th: "สรุปรายสัปดาห์", en: "Weekly summary" },
    problem: { th: "ผู้ใช้ไม่รู้ว่านิสัยการเดินทางของตัวเองเป็นอย่างไร", en: "Users don't see their own commute patterns" },
    decisions: [
      { th: "ไอเดียใหม่: สรุปสายกี่ครั้ง ค่าเดินทางต่อเดือน", en: "New: lateness count and monthly cost" },
      { th: "ไอเดียใหม่: แอปเรียนรู้จังหวะการเดินของผู้ใช้", en: "New: the app learns your walking pace" },
    ],
    isNew: true,
  },
  // ---------- เฟส 4 ----------
  {
    id: "consent",
    phase: 4,
    label: { th: "ขออนุญาต (PDPA)", en: "Consent (PDPA)" },
    problem: { th: "ข้อมูลตำแหน่งเป็นข้อมูลส่วนบุคคล ต้องขออนุญาตอย่างตรงไปตรงมา", en: "Location is personal data and needs honest consent" },
    decisions: [{ th: "บอกว่าใช้ทำอะไร แยกข้อที่จำเป็นกับข้อที่ไม่บังคับ ค่าเริ่มต้นคือไม่แชร์", en: "Explain the purpose, split required from optional, default off" }],
  },
  {
    id: "exchange",
    phase: 4,
    label: { th: "โหมดนักศึกษาแลกเปลี่ยน", en: "Exchange student mode" },
    problem: { th: "นักศึกษาต่างชาติไม่รู้วิธีขึ้นรถและจ่ายค่าโดยสาร", en: "International students don't know how to ride or pay" },
    decisions: [{ th: "คู่มือสั้น ๆ ทีละหัวข้อ + เบอร์ฉุกเฉิน", en: "Short how-to cards plus emergency numbers" }],
  },
  {
    id: "settings",
    phase: 4,
    label: { th: "ภาษา ธีม โหมดคนทำงาน", en: "Language, theme, worker mode" },
    problem: { th: "ผู้ใช้ต่างกลุ่มต้องการภาษา ธีม และการเข้าถึงต่างกัน", en: "Different users need different language, theme and access" },
    decisions: [
      { th: "สลับไทย/อังกฤษ และสว่าง/มืด/ตามเครื่อง ได้ทันที", en: "Switch Thai/English and light/dark/system instantly" },
      { th: "โหมดคนทำงาน: แอปเดียวกัน เปลี่ยนคำเป็น \"ทันงาน\" และใช้ตารางนัดประชุม เพื่อโชว์การขยายสู่คนทั่วไป", en: "Worker mode: same app, \"on time for work\" wording and a meeting schedule, showing the path to the general public" },
      { th: "เส้นทางไม่มีขั้นบันได (เฟส 3) และโหมดออฟไลน์", en: "Step-free routes (Phase 3) and offline mode" },
    ],
  },
];

export function noteFor(id: ScreenId): ScreenNote {
  return FLOW.find((n) => n.id === id) ?? FLOW[0];
}
