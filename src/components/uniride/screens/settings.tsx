"use client";

import { useState } from "react";
import { Accessibility, Briefcase, Languages, Monitor, Moon, ShieldCheck, Sun, Trash2, WifiOff } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useLang, type Lang, type Persona, type Text } from "@/lib/i18n";
import type { Consent } from "./consent";
import { ScreenHeader } from "../parts";
import { PrivacyPolicySheet } from "../sheets";

export type Theme = "light" | "dark" | "system";

const THEMES: { id: Theme; label: Text; icon: typeof Sun }[] = [
  { id: "light", label: { th: "สว่าง", en: "Light" }, icon: Sun },
  { id: "dark", label: { th: "มืด", en: "Dark" }, icon: Moon },
  { id: "system", label: { th: "ตามเครื่อง", en: "System" }, icon: Monitor },
];

const LANGS: { id: Lang; label: string }[] = [
  { id: "th", label: "ไทย" },
  { id: "en", label: "English" },
];

// ตัวเลือกแบบแบ่งช่อง (segmented control) ใช้ซ้ำทั้งภาษาและธีม
function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string; icon?: typeof Sun }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid gap-1 rounded-xl bg-muted p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }} role="group" aria-label={label}>
      {options.map((o) => {
        const Icon = o.icon;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={value === o.id}
            className={cn(
              "flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm transition-colors",
              value === o.id ? "bg-card font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function ToggleRow({ id, icon: Icon, title, hint, checked, onChange }: { id: string; icon: typeof Sun; title: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 px-4 py-3.5">
      <Icon className="mt-0.5 size-5 text-muted-foreground" aria-hidden="true" />
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-[15px]">{title}</span>
        <span className="text-xs leading-relaxed text-muted-foreground">{hint}</span>
      </span>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

export function SettingsScreen({
  theme,
  onTheme,
  offline,
  onOffline,
  stepFree,
  onStepFree,
  consent,
  onConsent,
  onDeleteData,
  onBack,
}: {
  theme: Theme;
  onTheme: (t: Theme) => void;
  offline: boolean;
  onOffline: (v: boolean) => void;
  stepFree: boolean;
  onStepFree: (v: boolean) => void;
  consent: Consent;
  onConsent: (c: Consent) => void;
  onDeleteData: () => void;
  onBack: () => void;
}) {
  const { tr, lang, setLang, persona, setPersona } = useLang();
  // การลบย้อนกลับไม่ได้ → กดครั้งแรกถามยืนยัน กดครั้งที่สองจึงลบ
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {policyOpen && <PrivacyPolicySheet onClose={() => setPolicyOpen(false)} />}
      <ScreenHeader title={tr({ th: "ตั้งค่า", en: "Settings" })} onBack={onBack} />
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-8">
        <section className="flex flex-col gap-2.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Languages className="size-4 text-brand" aria-hidden="true" />
            {tr({ th: "ภาษา", en: "Language" })}
          </h2>
          <Segmented label={tr({ th: "ภาษา", en: "Language" })} value={lang} options={LANGS} onChange={setLang} />
        </section>

        {/* โหมดคนทำงาน: แอปเดียวกัน เปลี่ยนคำและตารางให้เหมาะกับคนที่ต้องไปทำงานให้ทัน */}
        <section className="flex flex-col gap-2.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Briefcase className="size-4 text-brand" aria-hidden="true" />
            {tr({ th: "ใช้งานในฐานะ", en: "I'm using UniRide as" })}
          </h2>
          <Segmented<Persona>
            label={tr({ th: "ใช้งานในฐานะ", en: "Using as" })}
            value={persona}
            options={[
              { id: "student", label: tr({ th: "นักศึกษา", en: "Student" }) },
              { id: "worker", label: tr({ th: "คนทำงาน", en: "Worker" }) },
            ]}
            onChange={setPersona}
          />
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Moon className="size-4 text-brand" aria-hidden="true" />
            {tr({ th: "ธีม", en: "Theme" })}
          </h2>
          <Segmented
            label={tr({ th: "ธีม", en: "Theme" })}
            value={theme}
            options={THEMES.map((t) => ({ id: t.id, label: tr(t.label), icon: t.icon }))}
            onChange={onTheme}
          />
        </section>

        <ul className="flex shrink-0 flex-col divide-y overflow-hidden rounded-xl border bg-card">
          <li>
            <ToggleRow
              id="set-stepfree"
              icon={Accessibility}
              title={tr({ th: "เส้นทางไม่มีขั้นบันได", en: "Step-free routes only" })}
              hint={tr({ th: "แสดงเฉพาะเส้นทางที่มีลิฟต์ ทางลาด และบอกทางเดินที่มีหลังคา", en: "Only routes with lifts and ramps, with covered walkways noted" })}
              checked={stepFree}
              onChange={onStepFree}
            />
          </li>
          <li>
            <ToggleRow
              id="set-offline"
              icon={WifiOff}
              title={tr({ th: "โหมดออฟไลน์", en: "Offline mode" })}
              hint={tr({ th: "บันทึกเส้นทางและตารางเดินรถไว้ในเครื่อง ใช้ได้แม้สัญญาณอ่อน", en: "Keeps routes and timetables on the device for weak signal" })}
              checked={offline}
              onChange={onOffline}
            />
          </li>
        </ul>

        <section className="flex flex-col gap-2.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="size-4 text-brand" aria-hidden="true" />
            {tr({ th: "ความเป็นส่วนตัว (PDPA)", en: "Privacy (PDPA)" })}
          </h2>
          <ul className="flex shrink-0 flex-col divide-y overflow-hidden rounded-xl border bg-card">
            <li>
              <ToggleRow
                id="set-analytics"
                icon={ShieldCheck}
                title={tr({ th: "ส่งเวลาเดินทางแบบไม่ระบุตัวตน", en: "Share anonymous trip times" })}
                hint={tr({ th: "ช่วยให้เวลาทำนายแม่นขึ้นสำหรับทุกคน", en: "Makes predictions better for everyone" })}
                checked={consent.analytics}
                onChange={(v) => onConsent({ ...consent, analytics: v })}
              />
            </li>
          </ul>
          <button type="button" onClick={() => setPolicyOpen(true)} className="flex h-11 items-center justify-between rounded-xl border bg-card px-4 text-sm font-medium hover:bg-muted/60">
            {tr({ th: "อ่านนโยบายความเป็นส่วนตัว", en: "Read the privacy policy" })}
            <span aria-hidden="true" className="text-muted-foreground">›</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirmDelete) {
                onDeleteData();
                setConfirmDelete(false);
              } else {
                setConfirmDelete(true);
              }
            }}
            className={cn(
              "flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-medium",
              confirmDelete ? "border-urgent bg-urgent text-white" : "bg-card text-destructive hover:bg-urgent-soft",
            )}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            {confirmDelete
              ? tr({ th: "กดอีกครั้งเพื่อยืนยันการลบ", en: "Tap again to confirm" })
              : tr({ th: "ลบประวัติการเดินทางทั้งหมด", en: "Delete all trip history" })}
          </button>
          {confirmDelete && (
            <button type="button" onClick={() => setConfirmDelete(false)} className="h-10 text-sm text-muted-foreground hover:text-foreground">
              {tr({ th: "ยกเลิก", en: "Cancel" })}
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
