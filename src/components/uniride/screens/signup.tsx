"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { PLACES } from "@/lib/places";
import { ScreenHeader } from "../parts";
import { PrivacyPolicySheet } from "../sheets";

export type SignupResult = { name: string; universityId: string };

const UNIVERSITIES = PLACES.filter((p) => p.kind === "university");
const MIN_PASSWORD = 8;

export function SignupScreen({ onDone, onLogin }: { onDone: (r: SignupResult) => void; onLogin: () => void }) {
  const { tr } = useLang();
  const [name, setName] = useState("");
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [universityId, setUniversityId] = useState(UNIVERSITIES[0].id);
  const [agreed, setAgreed] = useState(false);
  // แสดงข้อผิดพลาดหลังกดสมัครครั้งแรกเท่านั้น (ไม่ขึ้นแดงตั้งแต่ยังไม่ได้พิมพ์ ซึ่งดูเหมือนดุผู้ใช้)
  const [submitted, setSubmitted] = useState(false);

  // ตรวจทีละช่อง: คืนข้อความผิดของช่องนั้น หรือ null ถ้าถูกแล้ว
  const errors = {
    name: name.trim() === "" ? tr({ th: "ใส่ชื่อที่ให้เพื่อนเห็น", en: "Enter a display name" }) : null,
    account:
      account.trim() === ""
        ? tr({ th: "ใส่อีเมลหรือเบอร์โทร", en: "Enter an email or phone number" })
        : !/^\S+@\S+\.\S+$/.test(account.trim()) && !/^0\d{8,9}$/.test(account.replace(/[-\s]/g, ""))
          ? tr({ th: "รูปแบบไม่ถูกต้อง เช่น name@mail.com หรือ 0812345678", en: "Use name@mail.com or 0812345678" })
          : null,
    password: password.length < MIN_PASSWORD ? tr({ th: `รหัสผ่านอย่างน้อย ${MIN_PASSWORD} ตัวอักษร`, en: `At least ${MIN_PASSWORD} characters` }) : null,
    // ยืนยันรหัสผ่าน: กันพิมพ์ผิดตอนสมัคร (ช่องรหัสผ่านซ่อนตัวอักษร ผู้ใช้มองไม่เห็นว่าพิมพ์อะไรไป)
    confirm:
      confirm === ""
        ? tr({ th: "พิมพ์รหัสผ่านอีกครั้ง", en: "Re-enter your password" })
        : confirm !== password
          ? tr({ th: "รหัสผ่านไม่ตรงกัน", en: "Passwords don't match" })
          : null,
    agreed: agreed ? null : tr({ th: "ต้องยอมรับนโยบายความเป็นส่วนตัวก่อนสมัคร", en: "Accept the privacy policy to continue" }),
  };
  const hasErrors = Object.values(errors).some((e) => e !== null);
  const show = (key: keyof typeof errors) => (submitted ? errors[key] : null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // หยุดการส่งฟอร์มแบบเดิมของเบราว์เซอร์ (ซึ่งจะโหลดหน้าใหม่)
    setSubmitted(true);
    if (hasErrors) return;
    onDone({ name: name.trim(), universityId });
  }

  const fieldClass = "h-12 rounded-xl bg-card px-3.5 text-base";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {policyOpen && <PrivacyPolicySheet onClose={() => setPolicyOpen(false)} />}
      <ScreenHeader title={tr({ th: "สมัครสมาชิก", en: "Create account" })} onBack={onLogin} />
      <form onSubmit={handleSubmit} noValidate className="pb-safe flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pt-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="su-name">{tr({ th: "ชื่อที่แสดง", en: "Display name" })}</Label>
          <Input id="su-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="nickname" maxLength={30} className={fieldClass} aria-invalid={Boolean(show("name"))} aria-describedby="su-name-err" />
          {show("name") && <p id="su-name-err" className="text-xs text-destructive">{show("name")}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="su-account">{tr({ th: "อีเมลหรือเบอร์โทรศัพท์", en: "Email or phone number" })}</Label>
          <Input id="su-account" value={account} onChange={(e) => setAccount(e.target.value)} inputMode="email" autoComplete="username" className={fieldClass} aria-invalid={Boolean(show("account"))} aria-describedby="su-account-err" />
          {show("account") && <p id="su-account-err" className="text-xs text-destructive">{show("account")}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="su-password">{tr({ th: "รหัสผ่าน", en: "Password" })}</Label>
          <div className="relative">
            <Input
              id="su-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className={cn(fieldClass, "pr-12")}
              aria-invalid={Boolean(show("password"))}
              aria-describedby="su-password-hint"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? tr({ th: "ซ่อนรหัสผ่าน", en: "Hide password" }) : tr({ th: "แสดงรหัสผ่าน", en: "Show password" })}
            >
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
          {/* บอกเงื่อนไขไว้ก่อนเสมอ ผู้ใช้จะได้ไม่ต้องเดาแล้วโดนแจ้งผิด */}
          <p id="su-password-hint" className={cn("text-xs", show("password") ? "text-destructive" : "text-muted-foreground")}>
            {show("password") ?? tr({ th: `อย่างน้อย ${MIN_PASSWORD} ตัวอักษร`, en: `At least ${MIN_PASSWORD} characters` })}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="su-confirm">{tr({ th: "ยืนยันรหัสผ่าน", en: "Confirm password" })}</Label>
          <Input
            id="su-confirm"
            type={showPassword ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            className={fieldClass}
            aria-invalid={Boolean(show("confirm"))}
            aria-describedby="su-confirm-err"
          />
          {show("confirm") && <p id="su-confirm-err" className="text-xs text-destructive">{show("confirm")}</p>}
          {/* ตรงกันแล้วบอกทันที ไม่ต้องรอกดสมัคร */}
          {!show("confirm") && confirm !== "" && confirm === password && (
            <p className="text-xs text-ok">{tr({ th: "รหัสผ่านตรงกัน", en: "Passwords match" })}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="su-university">{tr({ th: "มหาวิทยาลัย", en: "University" })}</Label>
          <select
            id="su-university"
            value={universityId}
            onChange={(e) => setUniversityId(e.target.value)}
            className="h-12 rounded-xl border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {UNIVERSITIES.map((u) => (
              <option key={u.id} value={u.id}>
                {tr(u.name)}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">{tr({ th: "ใช้เป็นปลายทางเริ่มต้น เปลี่ยนทีหลังได้", en: "Used as your default destination; change it anytime" })}</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="su-agree" className="flex cursor-pointer items-start gap-3 text-sm">
            <input id="su-agree" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" aria-describedby="su-agree-err" />
            <span>{tr({ th: "ฉันอ่านและยอมรับนโยบายความเป็นส่วนตัว (PDPA)", en: "I have read and accept the privacy policy (PDPA)" })}</span>
          </label>
          <button type="button" onClick={() => setPolicyOpen(true)} className="ml-8 self-start text-sm font-semibold text-brand underline underline-offset-2">
            {tr({ th: "อ่านนโยบายความเป็นส่วนตัว", en: "Read the privacy policy" })}
          </button>
          {show("agreed") && <p id="su-agree-err" className="text-xs text-destructive">{show("agreed")}</p>}
        </div>

        <Button type="submit" className="mt-2 h-12 rounded-xl text-base">
          {tr({ th: "สมัครสมาชิก", en: "Create account" })}
        </Button>

        <p className="pt-2 pb-2 text-center text-sm text-muted-foreground">
          {tr({ th: "มีบัญชีแล้ว?", en: "Already have an account?" })}{" "}
          <button type="button" onClick={onLogin} className="font-semibold text-brand hover:underline">
            {tr({ th: "เข้าสู่ระบบ", en: "Sign in" })}
          </button>
        </p>
      </form>
    </div>
  );
}
