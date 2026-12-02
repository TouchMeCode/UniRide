// สถานที่ที่ค้นหาได้ (ตัวอย่างสำหรับต้นแบบ) — พิกัดเป็นค่าประมาณ ใช้คำนวณระยะทางเท่านั้น
// ของจริงจะค้นผ่าน API แผนที่ (Google Places / Longdo) ตามที่ระบุใน BMC

import type { Text } from "./i18n";

export type PlaceKind = "university" | "dorm" | "station" | "landmark";
export type City = "bkk" | "cnx";

export type Place = {
  id: string;
  name: Text;
  kind: PlaceKind;
  city: City;
  lat: number;
  lng: number;
  rail?: boolean; // อยู่ใกล้สถานีรถไฟฟ้า (เดินถึง)
};

export const PLACES: Place[] = [
  // มหาวิทยาลัย
  { id: "spu", name: { th: "มหาวิทยาลัยศรีปทุม บางเขน", en: "Sripatum University, Bang Khen" }, kind: "university", city: "bkk", lat: 13.8577, lng: 100.5847, rail: true },
  { id: "ku", name: { th: "มหาวิทยาลัยเกษตรศาสตร์ บางเขน", en: "Kasetsart University, Bang Khen" }, kind: "university", city: "bkk", lat: 13.8476, lng: 100.5696, rail: true },
  { id: "cu", name: { th: "จุฬาลงกรณ์มหาวิทยาลัย", en: "Chulalongkorn University" }, kind: "university", city: "bkk", lat: 13.7384, lng: 100.532, rail: true },
  { id: "ru", name: { th: "มหาวิทยาลัยรามคำแหง", en: "Ramkhamhaeng University" }, kind: "university", city: "bkk", lat: 13.7563, lng: 100.6178, rail: false },
  { id: "cmu", name: { th: "มหาวิทยาลัยเชียงใหม่", en: "Chiang Mai University" }, kind: "university", city: "cnx", lat: 18.804, lng: 98.952 },
  // หอพัก
  { id: "dorm-latphrao", name: { th: "หอพัก ซ.ลาดพร้าว 1", en: "Dorm, Lat Phrao Soi 1" }, kind: "dorm", city: "bkk", lat: 13.816, lng: 100.562, rail: true },
  { id: "dorm-nimman", name: { th: "หอพัก ถ.นิมมานเหมินท์", en: "Dorm, Nimmanhaemin Rd" }, kind: "dorm", city: "cnx", lat: 18.798, lng: 98.968 },
  { id: "dorm-bangbua", name: { th: "หอพัก ซ.พหลโยธิน 48", en: "Dorm, Phahonyothin Soi 48" }, kind: "dorm", city: "bkk", lat: 13.862, lng: 100.591, rail: true },
  // สถานี / ย่าน
  { id: "mochit", name: { th: "BTS หมอชิต", en: "Mo Chit BTS" }, kind: "station", city: "bkk", lat: 13.8027, lng: 100.5537, rail: true },
  { id: "siam", name: { th: "BTS สยาม", en: "Siam BTS" }, kind: "station", city: "bkk", lat: 13.7456, lng: 100.5341, rail: true },
  { id: "victory", name: { th: "อนุสาวรีย์ชัยสมรภูมิ", en: "Victory Monument" }, kind: "station", city: "bkk", lat: 13.7628, lng: 100.5372, rail: true },
  { id: "central-ladprao", name: { th: "เซ็นทรัลลาดพร้าว", en: "Central Ladprao" }, kind: "landmark", city: "bkk", lat: 13.8165, lng: 100.5615, rail: true },
  { id: "dmk", name: { th: "สนามบินดอนเมือง", en: "Don Mueang Airport" }, kind: "landmark", city: "bkk", lat: 13.9126, lng: 100.6068, rail: true },
  { id: "futurepark", name: { th: "ฟิวเจอร์พาร์ค รังสิต", en: "Future Park Rangsit" }, kind: "landmark", city: "bkk", lat: 13.9894, lng: 100.6175, rail: false },
  { id: "maya", name: { th: "เมญ่า เชียงใหม่", en: "MAYA Chiang Mai" }, kind: "landmark", city: "cnx", lat: 18.8026, lng: 98.9675 },
  { id: "thaphae", name: { th: "ประตูท่าแพ", en: "Tha Phae Gate" }, kind: "landmark", city: "cnx", lat: 18.7877, lng: 98.9933 },
];

export const DEFAULT_ORIGIN = "dorm-latphrao";
export const DEFAULT_DESTINATION = "spu";

// ตำแหน่งปัจจุบันจาก GPS ไม่ได้อยู่ในรายการ → สร้างเป็น Place ชั่วคราว
export const CURRENT_LOCATION_ID = "current";

export function currentLocationPlace(lat: number, lng: number): Place {
  const near = nearestPlace(lat, lng);
  return {
    id: CURRENT_LOCATION_ID,
    name: { th: "ตำแหน่งปัจจุบัน", en: "Current location" },
    kind: "landmark",
    city: near.place.city,
    lat,
    lng,
    // ถือว่าใกล้รถไฟฟ้าถ้าอยู่ห่างสถานที่ที่ติดรถไฟฟ้าไม่เกิน 1.2 กม.
    rail: Boolean(near.place.rail) && near.km <= 1.2,
  };
}

export function placeById(id: string | null | undefined): Place | undefined {
  return PLACES.find((p) => p.id === id);
}

// ระยะทางเส้นตรงบนผิวโลก (สูตร haversine) หน่วยกิโลเมตร
export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function nearestPlace(lat: number, lng: number): { place: Place; km: number } {
  let best = PLACES[0];
  let bestKm = Infinity;
  for (const p of PLACES) {
    const km = haversineKm({ lat, lng }, p);
    if (km < bestKm) {
      best = p;
      bestKm = km;
    }
  }
  return { place: best, km: bestKm };
}

// ค้นหาแบบไม่สนตัวพิมพ์เล็ก-ใหญ่ ค้นทั้งชื่อไทยและอังกฤษ
export function searchPlaces(query: string): Place[] {
  const q = query.trim().toLowerCase();
  if (q === "") return PLACES;
  return PLACES.filter((p) => p.name.th.toLowerCase().includes(q) || p.name.en.toLowerCase().includes(q));
}
