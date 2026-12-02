// ตัวกลางอ่าน/เขียนค่าที่อยู่ "นอก React" (localStorage, URL hash, โหมดมืดของเครื่อง)
// ใช้คู่กับ useSyncExternalStore ของ React:
//   - ไม่ต้องคัดลอกค่าเข้า useState แล้วคอย sync ด้วย useEffect (ซึ่งทำให้ render ซ้ำสองรอบ)
//   - ฝั่ง server ไม่มี window → ส่งค่าเริ่มต้นให้ React ใช้ตอน hydrate แล้วค่อยอ่านค่าจริงในเบราว์เซอร์

type Listener = () => void;
const listeners = new Set<Listener>();

function emit() {
  for (const listener of listeners) listener();
}

// subscribe: React เรียกตอน component ต้องการฟังการเปลี่ยนแปลง และเรียกฟังก์ชันที่คืนไปตอนเลิกฟัง
export function subscribeBrowser(listener: Listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // อีกแท็บเปลี่ยนค่า
  window.addEventListener("hashchange", listener); // ผู้ใช้แก้ #hash เอง / กด back
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
    window.removeEventListener("hashchange", listener);
  };
}

// localStorage อาจ throw ได้ (โหมดส่วนตัวของบางเบราว์เซอร์) → ห่อ try/catch ไม่ให้แอปพัง
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // บันทึกไม่ได้ก็ไม่เป็นไร แค่ครั้งหน้าจะกลับเป็นค่าเริ่มต้น
  }
  emit();
}

export function readHash(): string {
  return window.location.hash.slice(1);
}

// เปลี่ยนหน้า = "เพิ่ม" รายการในประวัติของเบราว์เซอร์ (pushState)
// เพื่อให้ปุ่ม back ของมือถือ / ปัดย้อนบน iPhone กลับไปหน้าก่อนหน้าในแอปได้
// (ถ้าใช้ replaceState กด back แล้วจะหลุดออกจากเว็บทันที)
// state { uniride: true } = ป้ายบอกว่ารายการนี้เราเป็นคนเพิ่ม → ย้อนกลับได้อย่างปลอดภัย
export function pushHash(value: string) {
  // ถ้ารายการบนสุดเป็นของแผ่นล่าง (bottom sheet) ที่กำลังจะปิด → "แทนที่" มันด้วยหน้าใหม่
  // ไม่งั้นรายการของแผ่นจะค้างอยู่ใต้หน้าใหม่ และผู้ใช้ต้องกด back สองครั้งถึงจะย้อนกลับได้
  const onSheet = (window.history.state as { sheet?: boolean } | null)?.sheet;
  if (onSheet) window.history.replaceState({ uniride: true }, "", `#${value}`);
  else window.history.pushState({ uniride: true }, "", `#${value}`);
  emit(); // pushState/replaceState ไม่ยิง event "hashchange" → ต้องแจ้งผู้ฟังเอง
}

// ย้อนกลับ: ถ้าหน้าก่อนหน้าเป็นของแอปเรา ใช้ back ของเบราว์เซอร์ (ประวัติจะตรงกัน)
// ถ้าเปิดลิงก์ตรงมาที่หน้านี้ (ไม่มีหน้าก่อนหน้าในแอป) ให้กลับหน้าหลักแทน ไม่ใช่ออกจากเว็บ
export function goBack(fallback: string) {
  if ((window.history.state as { uniride?: boolean } | null)?.uniride) {
    window.history.back(); // เบราว์เซอร์จะยิง "hashchange" ให้เอง
  } else {
    window.history.replaceState(null, "", `#${fallback}`);
    emit();
  }
}

// โหมดมืดของเครื่อง (ใช้ตอนผู้ใช้เลือกธีม "ตามเครื่อง")
const DARK_QUERY = "(prefers-color-scheme: dark)";

export function subscribeSystemDark(listener: Listener) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export function readSystemDark(): boolean {
  return window.matchMedia(DARK_QUERY).matches;
}
