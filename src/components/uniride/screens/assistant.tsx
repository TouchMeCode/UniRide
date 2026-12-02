"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang, type Text } from "@/lib/i18n";
import { SUGGESTIONS, answer, matchQuestion, type AssistantContext, type QuestionId } from "@/lib/assistant";
import { ScreenHeader } from "../parts";

// เก็บข้อความเป็น Text (สองภาษา) ไม่ใช่ string → สลับภาษาแล้วแชตเก่าเปลี่ยนภาษาตามด้วย
type Message = { id: number; role: "user" | "ai"; text: Text };

const GREETING: Text = {
  th: "สวัสดีครับ ผมช่วยวางแผนการเดินทางไปมหาวิทยาลัยได้ ถามเป็นภาษาธรรมดาได้เลย",
  en: "Hi! I can help plan your trip to campus. Just ask in plain words.",
};

export function AssistantScreen({ ctx, onBack }: { ctx: AssistantContext; onBack: () => void }) {
  const { tr } = useLang();
  const [messages, setMessages] = useState<Message[]>([{ id: 0, role: "ai", text: GREETING }]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const nextId = useRef(1);

  // ล้าง timer ตอนออกจากหน้า ไม่งั้นมันจะไปเรียก setState หลังหน้าจอนี้หายไปแล้ว
  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  // เลื่อนลงข้อความล่าสุดทุกครั้งที่มีข้อความใหม่
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  function ask(question: Text, id: QuestionId | null) {
    if (thinking) return;
    setMessages((m) => [...m, { id: nextId.current++, role: "user", text: question }]);
    setThinking(true);
    // หน่วงเวลาเล็กน้อยให้รู้สึกเหมือนกำลังคิด (ของจริงคือรอคำตอบจากโมเดล)
    timerRef.current = window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, role: "ai", text: answer(id, ctx) }]);
      setThinking(false);
    }, 700);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    ask({ th: text, en: text }, matchQuestion(text));
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader
        title={tr({ th: "ผู้ช่วย UniRide", en: "UniRide assistant" })}
        onBack={onBack}
        action={<span className="mr-3 rounded bg-muted px-1.5 py-px text-[11px] text-muted-foreground">{tr({ th: "คำตอบจำลอง", en: "Mock answers" })}</span>}
      />

      <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-2 pb-4" aria-live="polite">
        {messages.map((m) =>
          m.role === "ai" ? (
            <div key={m.id} className="flex max-w-[88%] gap-2.5">
              <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground" aria-hidden="true">
                <Sparkles className="size-4" />
              </span>
              <p className="rounded-2xl rounded-tl-md bg-card px-3.5 py-2.5 text-[15px] leading-relaxed ring-1 ring-border">{tr(m.text)}</p>
            </div>
          ) : (
            <p key={m.id} className="max-w-[80%] self-end rounded-2xl rounded-tr-md bg-primary px-3.5 py-2.5 text-[15px] leading-relaxed text-primary-foreground">
              {tr(m.text)}
            </p>
          ),
        )}
        {thinking && (
          <div className="flex gap-2.5" aria-label={tr({ th: "กำลังคิด", en: "Thinking" })}>
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-accent text-accent-foreground" aria-hidden="true">
              <Sparkles className="size-4" />
            </span>
            <span className="flex items-center gap-1 rounded-2xl bg-card px-4 ring-1 ring-border">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 animate-pulse rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </span>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t bg-card px-4 pt-3 pb-safe">
        <div className="no-scrollbar fade-right -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
          {SUGGESTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              disabled={thinking}
              onClick={() => ask(s.text, s.id)}
              className="h-9 shrink-0 rounded-full border bg-background px-3.5 text-[13px] transition-colors hover:bg-muted disabled:opacity-50"
            >
              {tr(s.text)}
            </button>
          ))}
          <span className="w-6 shrink-0" aria-hidden="true" />
        </div>
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <label htmlFor="ai-input" className="sr-only">
            {tr({ th: "พิมพ์คำถาม", en: "Type a question" })}
          </label>
          <input
            id="ai-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={tr({ th: "ถามเรื่องการเดินทาง…", en: "Ask about your commute…" })}
            className="h-11 flex-1 rounded-full border border-input bg-background px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            aria-label={tr({ th: "ส่ง", en: "Send" })}
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity",
              "disabled:opacity-40",
            )}
          >
            <ArrowUp className="size-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
