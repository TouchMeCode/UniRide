"use client";

// ระบบสองภาษา (ไทย / อังกฤษ) แบบเขียนเอง ไม่ใช้ไลบรารี
//
// วิธีใช้: เขียนข้อความทั้งสองภาษาไว้คู่กันตรงจุดที่ใช้
//   const { tr } = useLang();
//   tr({ th: "ควรออกภายใน", en: "Leave by" })
//
// ทำไมไม่แยกเป็นไฟล์คำแปลแบบ key ("home.leaveBy"):
//   - ต้นแบบนี้ข้อความเยอะแต่ไม่มีนักแปลแยก การเห็นสองภาษาคู่กันตรงหน้าจอแก้ง่ายกว่ามาก
//   - type Text บังคับว่าต้องมีครบทั้ง th และ en → ลืมแปลแล้ว TypeScript ฟ้องทันที
//   ถ้าวันหน้าเพิ่มภาษาที่ 3 หรือมีทีมแปล ค่อยย้ายไปใช้ไฟล์คำแปล (เช่น next-intl)

import { createContext, useContext } from "react";

export type Lang = "th" | "en";
export type Text = Record<Lang, string>;

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
};

const LangContext = createContext<LangContextValue>({ lang: "th", setLang: () => {} });

// ใช้ Context เพราะแทบทุก component ต้องรู้ภาษา ถ้าส่งเป็น props ต้องส่งต่อกันหลายชั้นมาก
export const LangProvider = LangContext.Provider;

export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  const tr = (text: Text) => text[lang];
  return { lang, setLang, tr };
}

// หน่วยที่ใช้บ่อย
export const MIN: Text = { th: "นาที", en: "min" };
export const KM: Text = { th: "กม.", en: "km" };
export const BAHT: Text = { th: "บาท", en: "THB" };
export const FREE: Text = { th: "ฟรี", en: "Free" };
