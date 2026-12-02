"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLang } from "@/lib/i18n";
import { LogoMark } from "../parts";

// โลโก้ Google ตามแบบทางการ (4 สี) — ข้อยกเว้นเดียวของกฎ "ไอคอนสีเดียว" เพราะห้ามดัดแปลงสีโลโก้แบรนด์
function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.8Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58V6.6H1.28a12 12 0 0 0 0 10.8l4.01-3.11Z" />
      <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.6 4.59 1.8l3.44-3.44A11.94 11.94 0 0 0 12 0 12 12 0 0 0 1.28 6.6l4.01 3.11C6.23 6.87 8.88 4.76 12 4.76Z" />
    </svg>
  );
}

export function LoginScreen({ onDone }: { onDone: () => void }) {
  const { tr } = useLang();
  // ใส่ค่าตัวอย่างไว้ก่อน เพื่อให้กดผ่านได้ตอนพรีเซนต์
  const [account, setAccount] = useState("student@example.ac.th");
  const [password, setPassword] = useState("demo1234");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // หยุดการส่งฟอร์มแบบเดิมของเบราว์เซอร์ (ซึ่งจะโหลดหน้าใหม่)
    if (account.trim() === "" || password === "") {
      setError(true);
      return;
    }
    setError(false);
    onDone();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-safe">
      <div className="flex flex-col items-start gap-5 pt-10 pb-9">
        <LogoMark className="size-14" />
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[30px] leading-tight font-bold tracking-tight">UniRide</h1>
          <p className="text-[17px] leading-snug text-muted-foreground">
            {tr({ th: "ไปมหาลัย…ไม่ต้อง", en: "Get to class without " })}
            <span className="font-semibold text-brand">{tr({ th: "เดาเวลา", en: "guessing" })}</span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-2">
          <Label htmlFor="account">{tr({ th: "อีเมลหรือเบอร์โทรศัพท์", en: "Email or phone number" })}</Label>
          <Input
            id="account"
            type="text"
            inputMode="email"
            autoComplete="username"
            value={account}
            onChange={(e) => setAccount(e.target.value)}
            className="h-12 rounded-xl bg-card px-3.5 text-base"
            aria-invalid={error && account.trim() === ""}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{tr({ th: "รหัสผ่าน", en: "Password" })}</Label>
            <button type="button" className="text-sm font-medium text-brand hover:underline">
              {tr({ th: "ลืมรหัสผ่าน?", en: "Forgot password?" })}
            </button>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 rounded-xl bg-card pr-12 pl-3.5 text-base"
              aria-invalid={error && password === ""}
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
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {tr({ th: "กรอกอีเมลหรือเบอร์โทร และรหัสผ่านให้ครบ", en: "Enter your email or phone and your password" })}
          </p>
        )}

        <Button type="submit" className="mt-2 h-12 rounded-xl text-base">
          {tr({ th: "เข้าสู่ระบบ", en: "Sign in" })}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {tr({ th: "หรือ", en: "or" })}
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button type="button" variant="outline" onClick={onDone} className="h-12 gap-2.5 rounded-xl bg-card text-base">
        <GoogleG />
        {tr({ th: "เข้าสู่ระบบด้วย Google", en: "Continue with Google" })}
      </Button>

      <p className="mt-auto pt-8 text-center text-sm text-muted-foreground">
        {tr({ th: "ยังไม่มีบัญชี?", en: "New here?" })}{" "}
        <button type="button" className="font-semibold text-brand hover:underline">
          {tr({ th: "สมัครสมาชิก", en: "Create an account" })}
        </button>
      </p>
    </div>
  );
}
