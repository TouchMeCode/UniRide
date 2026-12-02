"use client";

// ระบบสองภาษา (ไทย / อังกฤษ) + สองกลุ่มผู้ใช้ (นักศึกษา / คนทำงาน) แบบเขียนเอง ไม่ใช้ไลบรารี
//
// วิธีใช้: เขียนข้อความทั้งสองภาษาไว้คู่กันตรงจุดที่ใช้
//   const { tr } = useLang();
//   tr({ th: "ควรออกภายใน", en: "Leave by" })
//
// ทำไมไม่แยกเป็นไฟล์คำแปลแบบ key ("home.leaveBy"):
//   - ต้นแบบนี้ข้อความเยอะแต่ไม่มีนักแปลแยก การเห็นสองภาษาคู่กันตรงหน้าจอแก้ง่ายกว่ามาก
//   - type Text บังคับว่าต้องมีครบทั้ง th และ en → ลืมแปลแล้ว TypeScript ฟ้องทันที

import { createContext, useContext } from "react";

import { localize, type Lang, type Persona, type Text } from "./persona";

export { localize };
export type { Lang, Persona, Text };

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  persona: Persona;
  setPersona: (persona: Persona) => void;
};

const LangContext = createContext<LangContextValue>({ lang: "th", setLang: () => {}, persona: "student", setPersona: () => {} });

// ใช้ Context เพราะแทบทุก component ต้องรู้ภาษา ถ้าส่งเป็น props ต้องส่งต่อกันหลายชั้นมาก
export const LangProvider = LangContext.Provider;

export function useLang() {
  const { lang, setLang, persona, setPersona } = useContext(LangContext);
  // tr = ข้อความในแอป (เปลี่ยนตามโหมดคนทำงาน) / trBase = ภาษาอย่างเดียว (ใช้กับโน้ตพรีเซนต์)
  const tr = (text: Text) => localize(text, lang, persona);
  const trBase = (text: Text) => text[lang];
  return { lang, setLang, persona, setPersona, tr, trBase };
}

// หน่วยที่ใช้บ่อย
export const MIN: Text = { th: "นาที", en: "min" };
export const KM: Text = { th: "กม.", en: "km" };
export const BAHT: Text = { th: "บาท", en: "THB" };
export const FREE: Text = { th: "ฟรี", en: "Free" };
