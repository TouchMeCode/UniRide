"use client";

import { useState } from "react";
import { ChartNoAxesColumn, ChevronRight, Globe, House, LogOut, Pencil, Settings, ShieldCheck, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLang, type Text } from "@/lib/i18n";
import type { ScreenId } from "../flow";
import { IconBadge, PhoneSheet, closeSheet } from "../parts";
import { Peep } from "../peep";
import { useTrip } from "../trip-context";

export type Profile = { name: string; avatar: string };

export const AVATARS = ["avatar-1", "avatar-2", "avatar-3", "avatar-4", "avatar-5", "avatar-6"];

const LINKS: { id: ScreenId; icon: LucideIcon; label: Text; hint: Text }[] = [
  { id: "insights", icon: ChartNoAxesColumn, label: { th: "สรุปการเดินทางรายสัปดาห์", en: "Weekly commute summary" }, hint: { th: "ทันเรียน 4/5 วัน", en: "On time 4/5 days" } },
  { id: "safety", icon: ShieldCheck, label: { th: "โหมดปลอดภัย", en: "Safety mode" }, hint: { th: "แชร์ตำแหน่งกับคนที่ไว้ใจ", en: "Share location with people you trust" } },
  { id: "exchange", icon: Globe, label: { th: "โหมดนักศึกษาแลกเปลี่ยน", en: "Exchange student mode" }, hint: { th: "คู่มือขนส่งและค่าโดยสาร", en: "Transit guide and fares" } },
  { id: "settings", icon: Settings, label: { th: "ตั้งค่า", en: "Settings" }, hint: { th: "ภาษา ธีม ออฟไลน์ ความเป็นส่วนตัว", en: "Language, theme, offline, privacy" } },
];

export function ProfileScreen({
  profile,
  onSaveProfile,
  onOpen,
  onEditOrigin,
  onLogout,
}: {
  profile: Profile;
  onSaveProfile: (p: Profile) => void;
  onOpen: (id: ScreenId) => void;
  onEditOrigin: () => void;
  onLogout: () => void;
}) {
  const { tr } = useLang();
  const [editing, setEditing] = useState(false);
  const { origin } = useTrip();

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-6">
        <div className="flex items-center gap-4 pt-4">
          <Peep name={profile.avatar} size={72} alt="" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-lg font-semibold">{profile.name}</span>
            <span className="text-sm text-muted-foreground">{tr({ th: "ม.ศรีปทุม · ปี 2", en: "SPU · Year 2" })}</span>
          </div>
          <Button variant="outline" onClick={() => setEditing(true)} className="h-10 gap-1.5 rounded-full bg-card px-3.5">
            <Pencil className="size-3.5" aria-hidden="true" />
            {tr({ th: "แก้ไข", en: "Edit" })}
          </Button>
        </div>

        <button type="button" onClick={onEditOrigin} className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3.5 text-left hover:bg-muted/60">
          <House className="size-5 text-muted-foreground" aria-hidden="true" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs text-muted-foreground">{tr({ th: "จุดเริ่ม", en: "Start point" })}</span>
            <span className="truncate text-[15px]">{tr(origin.name)}</span>
          </span>
          <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
        </button>

        <ul className="flex shrink-0 flex-col overflow-hidden rounded-xl border bg-card">
          {LINKS.map((link, i) => (
            <li key={link.id} className={cn(i > 0 && "border-t")}>
              <button type="button" onClick={() => onOpen(link.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60">
                <IconBadge icon={link.icon} className="size-9 [&_svg]:size-4.5" />
                <span className="flex flex-1 flex-col">
                  <span className="text-[15px] font-medium">{tr(link.label)}</span>
                  <span className="text-xs text-muted-foreground">{tr(link.hint)}</span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onLogout}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border bg-card text-[15px] font-medium text-destructive hover:bg-urgent-soft"
        >
          <LogOut className="size-4" aria-hidden="true" />
          {tr({ th: "ออกจากระบบ", en: "Sign out" })}
        </button>
      </div>

      {editing && (
        <EditProfileSheet
          profile={profile}
          onClose={() => setEditing(false)}
          onSave={(p) => {
            onSaveProfile(p);
            closeSheet(() => setEditing(false));
          }}
        />
      )}
    </div>
  );
}

// แก้ไขโปรไฟล์: ฟอร์มเก็บค่าที่กำลังแก้ไว้ในตัวเอง (draft) กดบันทึกค่อยส่งออกไป
// ถ้าแก้ตรงเข้า state หลักทันที กด "ปิด" แล้วค่าที่แก้ครึ่ง ๆ จะค้างอยู่
function EditProfileSheet({ profile, onClose, onSave }: { profile: Profile; onClose: () => void; onSave: (p: Profile) => void }) {
  const { tr } = useLang();
  const [draft, setDraft] = useState(profile);
  const nameMissing = draft.name.trim() === "";

  return (
    <PhoneSheet title={tr({ th: "แก้ไขโปรไฟล์", en: "Edit profile" })} onClose={onClose}>
      <div className="flex flex-col gap-5 pb-2">
        <div className="flex justify-center">
          <Peep name={draft.avatar} size={96} />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{tr({ th: "เลือกรูปโปรไฟล์", en: "Choose an avatar" })}</legend>
          <div className="grid grid-cols-6 gap-2">
            {AVATARS.map((a, i) => (
              <button
                key={a}
                type="button"
                onClick={() => setDraft({ ...draft, avatar: a })}
                aria-pressed={draft.avatar === a}
                aria-label={tr({ th: `รูปแบบที่ ${i + 1}`, en: `Avatar ${i + 1}` })}
                className={cn(
                  "rounded-full p-0.5 ring-2 transition-shadow",
                  draft.avatar === a ? "ring-brand" : "ring-transparent hover:ring-border",
                )}
              >
                <Peep name={a} size={44} className="size-full" />
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <Label htmlFor="profile-name">{tr({ th: "ชื่อที่แสดง", en: "Display name" })}</Label>
          <Input
            id="profile-name"
            value={draft.name}
            maxLength={30}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="h-12 rounded-xl bg-card px-3.5 text-base"
            aria-invalid={nameMissing}
            aria-describedby="profile-name-hint"
          />
          <p id="profile-name-hint" className={cn("text-xs", nameMissing ? "text-destructive" : "text-muted-foreground")}>
            {nameMissing
              ? tr({ th: "ใส่ชื่ออย่างน้อย 1 ตัวอักษร", en: "Enter at least one character" })
              : tr({ th: "เพื่อนร่วมทางจะเห็นชื่อนี้", en: "Carpool matches will see this name" })}
          </p>
        </div>

        <Button onClick={() => onSave({ ...draft, name: draft.name.trim() })} disabled={nameMissing} className="h-12 rounded-xl text-base">
          {tr({ th: "บันทึก", en: "Save" })}
        </Button>
      </div>
    </PhoneSheet>
  );
}
