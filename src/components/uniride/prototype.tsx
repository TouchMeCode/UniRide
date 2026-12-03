"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { goBack, pushHash, readHash, readStored, readSystemDark, subscribeBrowser, subscribeSystemDark, writeStored } from "@/lib/browser-store";
import { LangProvider, localize, type Lang, type Persona, type Text } from "@/lib/i18n";
import { DISRUPTION, GREEN, INITIAL_REPORTS, REPORT_LABEL, type Report, type ReportType } from "@/lib/sample-data";
import { CURRENT_LOCATION_ID, DEFAULT_DESTINATION, DEFAULT_ORIGIN, currentLocationPlace, nearestPlace, placeById } from "@/lib/places";
import { planTrip } from "@/lib/route-gen";
import { EXAM_EXTRA_BUFFER, TRIP, alertAt, applyConditions, leaveBy, toClock, type SortBy } from "@/lib/trip";
import { FLOW, noteFor, type AlertSettings, type ScreenId, type Simulation } from "./flow";
import { BottomNav, LogoMark, StatusBar, type Tab } from "./parts";
import { FlowNav, NotesPanel } from "./presenter";
import { LocationSheet, ShareEtaSheet } from "./sheets";
import { TripProvider } from "./trip-context";
import { SearchScreen, type SearchTarget } from "./screens/search";
import { AlertSetupScreen } from "./screens/alert-setup";
import { AssistantScreen } from "./screens/assistant";
import { CarpoolScreen } from "./screens/carpool";
import { CommunityScreen } from "./screens/community";
import { ConsentScreen, type Consent } from "./screens/consent";
import { ExchangeScreen } from "./screens/exchange";
import { GreenScreen } from "./screens/green";
import { HomeScreen, type ModeFilter } from "./screens/home";
import { InboxScreen } from "./screens/inbox";
import { InsightsScreen } from "./screens/insights";
import { IntroScreen } from "./screens/intro";
import { LoginScreen } from "./screens/login";
import { ParkingScreen } from "./screens/parking";
import { PlanBScreen } from "./screens/plan-b";
import { ProfileScreen, type Profile } from "./screens/profile";
import { ReportScreen } from "./screens/report";
import { RouteDetailScreen } from "./screens/route-detail";
import { SafetyScreen } from "./screens/safety";
import { SavedScreen } from "./screens/saved";
import { ScheduleScreen } from "./screens/schedule";
import { SettingsScreen, type Theme } from "./screens/settings";
import { SignupScreen } from "./screens/signup";
import { ShuttleScreen } from "./screens/shuttle";
import { WidgetScreen } from "./screens/widget";

const SCREEN_IDS = FLOW.map((n) => n.id);

function isScreenId(value: string): value is ScreenId {
  return (SCREEN_IDS as string[]).includes(value);
}

// หน้าจอไหนมีเมนูล่าง และเมนูไหนต้องไฮไลต์ (หน้าย่อยไม่มีเมนูล่าง ใช้ปุ่มย้อนกลับแทน)
const TAB_OF: Partial<Record<ScreenId, Tab>> = {
  home: "home",
  schedule: "schedule",
  community: "community",
  saved: "saved",
  profile: "profile",
};

export function Prototype() {
  // ---------- state ทั้งหมดของเดโม ----------
  // เก็บไว้ที่ component แม่ที่เดียว แล้วส่งลงไปเป็น props → เห็นชัดว่าข้อมูลไหลจากไหนไปไหน
  // ภาษาใช้ Context แทน เพราะแทบทุก component ต้องใช้ (ส่ง props ต่อกันหลายชั้นจะรก)
  // หน้าจอปัจจุบัน / ภาษา / ธีม อ่านจาก "ของภายนอก React" (URL hash, localStorage) ผ่าน useSyncExternalStore
  // ค่าที่ 3 คือค่าฝั่ง server (ไม่มี window) — React ใช้ตอน hydrate แล้วค่อยเปลี่ยนเป็นค่าจริงในเบราว์เซอร์
  const hash = useSyncExternalStore(subscribeBrowser, readHash, () => "");
  const screen: ScreenId = isScreenId(hash) ? hash : "login";
  const storedLang = useSyncExternalStore(subscribeBrowser, () => readStored("uniride-lang"), () => null);
  const lang: Lang = storedLang === "en" ? "en" : "th";
  const setLang = useCallback((next: Lang) => writeStored("uniride-lang", next), []);
  const storedTheme = useSyncExternalStore(subscribeBrowser, () => readStored("uniride-theme"), () => null);
  const theme: Theme = storedTheme === "dark" || storedTheme === "system" ? storedTheme : "light";
  const setTheme = useCallback((next: Theme) => writeStored("uniride-theme", next), []);
  const systemDark = useSyncExternalStore(subscribeSystemDark, readSystemDark, () => false);
  // โหมดผู้ใช้: นักศึกษา / คนทำงาน (เก็บไว้ใน localStorage เหมือนภาษาและธีม)
  const storedPersona = useSyncExternalStore(subscribeBrowser, () => readStored("uniride-persona"), () => null);
  const persona: Persona = storedPersona === "worker" ? "worker" : "student";
  const setPersona = useCallback((next: Persona) => writeStored("uniride-persona", next), []);

  // ---------- จุดเริ่ม / ปลายทาง (จำไว้ใน localStorage) ----------
  const storedOrigin = useSyncExternalStore(subscribeBrowser, () => readStored("uniride-origin"), () => null);
  const storedDest = useSyncExternalStore(subscribeBrowser, () => readStored("uniride-destination"), () => null);
  // ตำแหน่งล่าสุดที่ได้จาก GPS เก็บเป็นข้อความ JSON → เปิดแอปครั้งหน้าใช้ได้ทันที ไม่ต้องรอ GPS
  const storedLastLoc = useSyncExternalStore(subscribeBrowser, () => readStored("uniride-last-loc"), () => null);
  const locationAsked = useSyncExternalStore(subscribeBrowser, () => readStored("uniride-loc-asked"), () => null) === "1";
  const [locating, setLocating] = useState(false);
  const [searchTarget, setSearchTarget] = useState<SearchTarget>("to");

  // useMemo: แปลง JSON / สร้าง Place ใหม่เฉพาะตอนค่าที่เก็บไว้เปลี่ยน ไม่ใช่ทุกครั้งที่วาดจอ
  const origin = useMemo(() => {
    if (storedOrigin === CURRENT_LOCATION_ID && storedLastLoc) {
      try {
        const { lat, lng } = JSON.parse(storedLastLoc) as { lat: number; lng: number };
        if (typeof lat === "number" && typeof lng === "number") return currentLocationPlace(lat, lng);
      } catch {
        // ข้อมูลเสีย → ใช้ค่าเริ่มต้นด้านล่าง
      }
    }
    return placeById(storedOrigin) ?? placeById(DEFAULT_ORIGIN)!;
  }, [storedOrigin, storedLastLoc]);
  const destination = useMemo(() => placeById(storedDest) ?? placeById(DEFAULT_DESTINATION)!, [storedDest]);
  const plan = useMemo(() => planTrip(origin, destination), [origin, destination]);

  const [selectedRouteId, setSelectedRouteId] = useState("bts-walk");
  const [viewRouteId, setViewRouteId] = useState("bts-walk");
  const [filter, setFilter] = useState<ModeFilter>("all");
  const [sortBy, setSortBy] = useState<SortBy>("reliability");
  const [savedIds, setSavedIds] = useState<string[]>(["bts-walk"]);
  const [alert, setAlert] = useState<AlertSettings>({
    classStart: TRIP.firstClass.start,
    buffer: 10,
    remindBefore: 10,
    trafficAlerts: true,
    enabled: false,
    wakeAlarm: true,
    prepMinutes: 45,
    lineEnabled: false,
    lineConnected: false,
  });
  const [sim, setSim] = useState<Simulation>({ rain: false, disruption: false, exam: false, offline: false });
  const [stepFree, setStepFree] = useState(false);
  const [consent, setConsent] = useState<Consent>({ location: true, analytics: false });
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [confirmed, setConfirmed] = useState<string[]>([]);
  const [carpoolRequest, setCarpoolRequest] = useState<string | null>(null);
  const [safetySharing, setSafetySharing] = useState(false);
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [greenPoints, setGreenPoints] = useState(GREEN.points);
  const [redeemed, setRedeemed] = useState<string[]>([]);
  const [profile, setProfile] = useState<Profile>({ name: "ผู้ใช้ตัวอย่าง", avatar: "avatar-3" });
  // เก็บข้อความ toast เป็นสองภาษา (Text) แล้วเลือกภาษาตอนแสดง → สลับภาษาแล้วข้อความที่ลอยอยู่เปลี่ยนตามทันที
  const [toast, setToast] = useState<Text | null>(null);
  const [showPush, setShowPush] = useState(false);
  const [sheet, setSheet] = useState<"share" | null>(null);

  // ---------- ค่าที่ "คำนวณจาก state" (ไม่เก็บซ้ำใน state เพื่อไม่ให้ค่าไม่ตรงกัน) ----------
  // useMemo: ปรับเส้นทางใหม่เฉพาะตอนสถานการณ์ฝน/เหตุขัดข้องเปลี่ยน ไม่ต้องทำทุกครั้งที่วาดจอ
  const routes = useMemo(
    () => plan.routes.map((r) => applyConditions(r, { rain: sim.rain, railDelay: sim.disruption ? DISRUPTION.extraMinutes : 0 })),
    [plan, sim.rain, sim.disruption],
  );
  // เปิด "เส้นทางไม่มีขั้นบันได" แล้ว หน้าที่ "แนะนำ" ทางเลือกเอง (แผนสำรอง, ผู้ช่วย AI) ต้องไม่เสนอทางที่ไปไม่ได้
  // หน้าหลักไม่ใช้ตัวนี้ เพราะกรองเองพร้อมข้อความ "ไม่มีเส้นทางที่ตรงเงื่อนไข" อยู่แล้ว
  const usableRoutes = stepFree ? routes.filter((r) => r.stepFree) : routes;
  // เปลี่ยนจุดเริ่ม/ปลายทางแล้ว id เดิมอาจไม่มี → ใช้เส้นทางแรก, ไกลเกินจนไม่มีเส้นทาง → ใช้ตัวเลือกเรียกรถกันจอพัง
  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? routes[0] ?? plan.rideHail;
  const viewRoute = routes.find((r) => r.id === viewRouteId) ?? routes[0] ?? plan.rideHail;
  const buffer = alert.buffer + (sim.exam ? EXAM_EXTRA_BUFFER : 0);
  const leave = leaveBy(alert.classStart, selectedRoute, buffer);
  const isDark = theme === "dark" || (theme === "system" && systemDark);
  const tr = (t: Text) => localize(t, lang, persona);

  // ---------- ส่งค่าภาษา/ธีมออกไปให้ <html> (เป็นการ sync ไปยังของภายนอก ไม่มี setState) ----------
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // ---------- เปลี่ยนหน้า = เพิ่ม URL hash (#home) ลงในประวัติของเบราว์เซอร์ ----------
  // URL เป็นแหล่งความจริงของ "หน้าปัจจุบัน" → เปิดลิงก์ตรงไปหน้าที่ต้องการได้ และปุ่ม back ของมือถือใช้ได้
  const go = useCallback(
    (next: ScreenId) => {
      setSheet(null);
      if (next !== screen) pushHash(next);
    },
    [screen],
  );

  const back = useCallback(() => {
    setSheet(null);
    goBack("home");
  }, []);

  // จำลองการแจ้งเตือน: เปิด LINE ไว้ → บอกด้วยว่าส่งเข้า LINE แล้ว (mockup)
  function simulatePush() {
    setShowPush(true);
    if (alert.lineEnabled) setToast({ th: "ส่งเข้า LINE แล้วด้วย (จำลอง)", en: "Also sent to LINE (demo)" });
  }

  // ---------- ตำแหน่งปัจจุบัน ----------
  // ขอจากเบราว์เซอร์ (navigator.geolocation) → เบราว์เซอร์ถามผู้ใช้เองครั้งแรก
  // setState อยู่ใน callback ของ GPS (ไม่ใช่ตรง ๆ ใน effect) จึงไม่ทำให้วาดจอซ้ำเป็นทอด ๆ
  const requestLocation = useCallback(() => {
    writeStored("uniride-loc-asked", "1");
    if (!("geolocation" in navigator)) {
      setToast({ th: "อุปกรณ์นี้หาตำแหน่งไม่ได้ เลือกจุดเริ่มเองได้", en: "This device can't share location — choose a start point" });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        writeStored("uniride-last-loc", JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }));
        writeStored("uniride-origin", CURRENT_LOCATION_ID);
        setToast({ th: "ใช้ตำแหน่งปัจจุบันเป็นจุดเริ่มแล้ว", en: "Starting from your current location" });
      },
      (err) => {
        setLocating(false);
        setToast(
          err.code === err.PERMISSION_DENIED
            ? { th: "ไม่ได้รับอนุญาตตำแหน่ง เลือกจุดเริ่มเองได้", en: "Location not allowed — choose a start point instead" }
            : { th: "หาตำแหน่งไม่ได้ ลองอีกครั้งหรือเลือกเอง", en: "Couldn't find you — try again or choose a start point" },
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }, []);

  // เปิดแอปแล้วจุดเริ่มคือ "ตำแหน่งปัจจุบัน" → อัปเดตพิกัดเงียบ ๆ (เบราว์เซอร์ไม่ถามซ้ำถ้าเคยอนุญาตแล้ว)
  useEffect(() => {
    if (readStored("uniride-origin") !== CURRENT_LOCATION_ID || !("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => writeStored("uniride-last-loc", JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude })),
      () => {},
      { timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }, []);

  function openSearch(target: SearchTarget) {
    setSearchTarget(target);
    go("search");
  }

  function pickPlace(target: SearchTarget, placeId: string) {
    // หน้าค้นหาปิดตัวเลือกที่ซ้ำกับอีกฝั่งไว้แล้ว จึงไม่มีทางได้จุดเริ่มกับปลายทางเป็นที่เดียวกัน
    if (target === "from") writeStored("uniride-origin", placeId);
    else writeStored("uniride-destination", placeId);
    back();
  }

  function swapEnds() {
    // ตำแหน่งปัจจุบันเป็นปลายทางไม่ได้ (ไม่มีชื่อสถานที่) → ใช้สถานที่ที่ใกล้ที่สุดแทน
    const newDest = origin.id === CURRENT_LOCATION_ID ? nearestPlace(origin.lat, origin.lng).place.id : origin.id;
    writeStored("uniride-origin", destination.id);
    writeStored("uniride-destination", newDest);
  }

  // แผ่นขออนุญาตตำแหน่ง: ขึ้นครั้งแรกที่เข้าหน้าหลัก ถ้ายังไม่เคยถามและผู้ใช้ยินยอมเรื่องตำแหน่งแล้ว
  // คำนวณจากเงื่อนไขตรง ๆ แทนการ setState ใน useEffect
  const showLocationAsk = screen === "home" && !locationAsked && consent.location && sheet === null;

  // คีย์ลัดตอนพรีเซนต์: ← → เปลี่ยนหน้าตามลำดับ
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // e.target อาจเป็น document/window ซึ่งไม่มี closest() → เช็กว่าเป็น Element ก่อน
      const target = e.target;
      if (target instanceof Element && target.closest("input, textarea, [role='slider']")) return; // กำลังพิมพ์/ลาก อย่าแย่งปุ่มลูกศร
      const i = SCREEN_IDS.indexOf(screen);
      if (e.key === "ArrowRight" && i < SCREEN_IDS.length - 1) go(SCREEN_IDS[i + 1]);
      if (e.key === "ArrowLeft" && i > 0) go(SCREEN_IDS[i - 1]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, go]);

  // toast / การแจ้งเตือนจำลอง หายเองตามเวลา (ล้าง timer เก่าทุกครั้ง กันหายเร็วผิดจังหวะ)
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!showPush) return;
    const id = window.setTimeout(() => setShowPush(false), 6000);
    return () => window.clearTimeout(id);
  }, [showPush]);

  // ---------- การกระทำของผู้ใช้ ----------
  function openRoute(id: string) {
    setViewRouteId(id);
    go("route");
  }

  function toggleSaved(id: string) {
    const willSave = !savedIds.includes(id);
    setSavedIds(willSave ? [...savedIds, id] : savedIds.filter((x) => x !== id));
    setToast(willSave ? ({ th: "บันทึกเป็นเส้นทางโปรดแล้ว", en: "Route saved" }) : ({ th: "นำออกจากเส้นทางโปรดแล้ว", en: "Route removed" }));
  }

  function onTab(tab: Tab) {
    go(tab);
  }

  function saveAlert() {
    setAlert({ ...alert, enabled: true });
    setToast({ th: `ตั้งแจ้งเตือนแล้ว · เตือน ${toClock(alertAt(leave, alert.remindBefore))}`, en: `Reminder set for ${toClock(alertAt(leave, alert.remindBefore))}` });
    go("home");
  }

  function submitReport(type: ReportType) {
    setReports([{ id: `u${Date.now()}`, type, place: { th: "ใกล้ BTS ห้าแยกลาดพร้าว", en: "Near Ha Yaek Lat Phrao BTS" }, minutesAgo: 0, confirms: 0 }, ...reports]);
    setToast({ th: `ส่งรายงาน "${REPORT_LABEL[type].th}" แล้ว ขอบคุณครับ`, en: `"${REPORT_LABEL[type].en}" reported — thanks!` });
    go("inbox");
  }

  // ---------- เลือกหน้าจอที่จะแสดง ----------
  function renderScreen() {
    switch (screen) {
      case "login":
        return <LoginScreen onDone={() => go("intro-1")} onSignup={() => go("signup")} />;
      case "signup":
        return (
          <SignupScreen
            onLogin={back}
            onDone={({ name, universityId }) => {
              setProfile({ ...profile, name });
              writeStored("uniride-destination", universityId);
              setToast({ th: "สมัครสมาชิกแล้ว ยินดีต้อนรับ", en: "Account created — welcome" });
              go("intro-1");
            }}
          />
        );
      case "intro-1":
      case "intro-2":
      case "intro-3": {
        const step = Number(screen.slice(-1)) - 1;
        return <IntroScreen step={step} onNext={() => go(step < 2 ? (`intro-${step + 2}` as ScreenId) : "consent")} onSkip={() => go("consent")} />;
      }
      case "consent":
        return <ConsentScreen consent={consent} onChange={setConsent} onDone={() => go("home")} />;
      case "home":
        return (
          <HomeScreen
            routes={routes}
            route={selectedRoute}
            alert={alert}
            buffer={buffer}
            sim={sim}
            filter={filter}
            sortBy={sortBy}
            stepFreeOnly={stepFree}
            onFilter={setFilter}
            onSort={setSortBy}
            onToggleRain={(rain) => setSim({ ...sim, rain })}
            onOpenRoute={openRoute}
            onOpenAlert={() => go("alert")}
            onOpenInbox={() => go("inbox")}
            onOpenPlanB={() => go("plan-b")}
            onOpenSearch={openSearch}
            onSwap={swapEnds}
            onOpenAssistant={() => go("assistant")}
          />
        );
      case "route":
        return (
          <RouteDetailScreen
            route={viewRoute}
            alert={alert}
            buffer={buffer}
            isSaved={savedIds.includes(viewRoute.id)}
            stepFreeOnly={stepFree}
            onToggleSave={() => toggleSaved(viewRoute.id)}
            onShare={() => setSheet("share")}
            onBack={back}
            onSetAlert={() => {
              setSelectedRouteId(viewRoute.id);
              go("alert");
            }}
          />
        );
      case "alert":
        return (
          <AlertSetupScreen
            route={selectedRoute}
            alert={alert}
            examExtra={sim.exam}
            onChange={setAlert}
            onSave={saveAlert}
            onPreview={simulatePush}
            onBack={back}
          />
        );
      case "search":
        return (
          <SearchScreen
            target={searchTarget}
            onTarget={setSearchTarget}
            onPick={pickPlace}
            onSwap={swapEnds}
            onUseCurrent={() => {
              requestLocation();
              back();
            }}
            locating={locating}
            onBack={back}
          />
        );
      case "saved":
        return <SavedScreen routes={routes} savedIds={savedIds} onOpenRoute={openRoute} onBrowse={() => go("home")} />;
      case "profile":
        return (
          <ProfileScreen
            profile={profile}
            onSaveProfile={(p) => {
              setProfile(p);
              setToast({ th: "บันทึกโปรไฟล์แล้ว", en: "Profile saved" });
            }}
            onOpen={go}
            onEditOrigin={() => openSearch("from")}
            onLogout={() => go("login")}
          />
        );
      case "schedule":
        return (
          <ScheduleScreen
            route={selectedRoute}
            buffer={alert.buffer}
            calendarConnected={calendarConnected}
            onConnect={() => {
              setCalendarConnected(true);
              setToast({ th: "เชื่อม Google Calendar แล้ว (จำลอง)", en: "Google Calendar connected (demo)" });
            }}
          />
        );
      case "inbox":
        return (
          <InboxScreen
            sim={sim}
            reports={reports}
            confirmed={confirmed}
            reminderText={alert.enabled ? tr({ th: `แจ้งเตือนออกเดินทางเวลา ${toClock(alertAt(leave, alert.remindBefore))}`, en: `Leave reminder at ${toClock(alertAt(leave, alert.remindBefore))}` }) : null}
            onConfirm={(id) => setConfirmed(confirmed.includes(id) ? confirmed.filter((x) => x !== id) : [...confirmed, id])}
            onReport={() => go("report")}
            onOpenAlert={() => go("alert")}
            onBack={back}
          />
        );
      case "report":
        return <ReportScreen onSubmit={submitReport} onBack={back} />;
      case "plan-b":
        return (
          <PlanBScreen
            routes={usableRoutes}
            classStart={alert.classStart}
            suggestedLeave={leave}
            rideHail={plan.rideHail}
            onRide={() => setToast({ th: "เปิดแอปเรียกรถ (จำลอง)", en: "Opening ride-hailing app (demo)" })}
            onOpenRoute={openRoute}
            onBack={back}
          />
        );
      case "widget":
        return <WidgetScreen route={selectedRoute} leave={leave} onBack={back} />;
      case "assistant":
        return (
          <AssistantScreen
            ctx={{ routes: usableRoutes, current: selectedRoute, classStart: alert.classStart, buffer: alert.buffer, prepMinutes: alert.prepMinutes }}
            onBack={back}
          />
        );
      case "community":
        return <CommunityScreen onOpen={go} joinedCarpool={carpoolRequest !== null} />;
      case "carpool":
        return (
          <CarpoolScreen
            requested={carpoolRequest}
            onRequest={(id) => {
              const cancelling = carpoolRequest === id;
              setCarpoolRequest(cancelling ? null : id);
              setToast(cancelling ? ({ th: "ยกเลิกคำขอแล้ว", en: "Request cancelled" }) : ({ th: "ส่งคำขอร่วมทางแล้ว", en: "Ride request sent" }));
            }}
            onBack={back}
          />
        );
      case "shuttle":
        return (
          <ShuttleScreen
            urgent={sim.disruption}
            onSaveCoupon={() => setToast({ th: "เก็บคูปองแล้ว ใช้ได้ที่ร้านหน้าอาคาร 11", en: "Coupon saved — use it at the café by Bldg 11" })}
            onBack={back}
          />
        );
      case "green":
        return (
          <GreenScreen
            points={greenPoints}
            redeemed={redeemed}
            onRedeem={(id, cost) => {
              setGreenPoints(greenPoints - cost);
              setRedeemed([...redeemed, id]);
              setToast({ th: "แลกส่วนลดแล้ว โชว์คูปองที่ร้านได้เลย", en: "Redeemed — show the coupon at the shop" });
            }}
            onBack={back}
          />
        );
      case "safety":
        return (
          <SafetyScreen
            sharing={safetySharing}
            onSharing={setSafetySharing}
            onSos={() => setToast({ th: "จำลอง: โทร 191 และส่งตำแหน่งให้คนที่ไว้ใจแล้ว", en: "Demo: calling 191 and sharing location" })}
            onBack={back}
          />
        );
      case "parking":
        return <ParkingScreen onBack={back} />;
      case "insights":
        return <InsightsScreen routes={routes} currentId={selectedRoute.id} onBack={back} />;
      case "exchange":
        return <ExchangeScreen onBack={back} />;
      case "settings":
        return (
          <SettingsScreen
            theme={theme}
            onTheme={setTheme}
            offline={sim.offline}
            onOffline={(offline) => setSim({ ...sim, offline })}
            stepFree={stepFree}
            onStepFree={setStepFree}
            consent={consent}
            onConsent={setConsent}
            onDeleteData={() => setToast({ th: "ลบประวัติการเดินทางแล้ว", en: "Trip history deleted" })}
            onBack={back}
          />
        );
    }
  }

  const tab = TAB_OF[screen];
  const note = noteFor(screen);

  return (
    <LangProvider value={{ lang, setLang, persona, setPersona }}>
      <TripProvider value={{ origin, destination, plan, usingCurrentLocation: origin.id === CURRENT_LOCATION_ID }}>
      <div className="min-h-dvh bg-stage lg:grid lg:grid-cols-[minmax(280px,360px)_auto_minmax(200px,250px)] lg:items-center lg:justify-center lg:gap-12 lg:px-8 lg:py-6">
        <NotesPanel
          note={note}
          index={SCREEN_IDS.indexOf(screen)}
          sim={sim}
          onSim={setSim}
          onPush={simulatePush}
          isDark={isDark}
          onToggleDark={() => setTheme(isDark ? "light" : "dark")}
          onTogglePersona={() => setPersona(persona === "worker" ? "student" : "worker")}
        />

        {/* โทรศัพท์: จอเล็กเต็มจอเหมือนแอปจริง / จอใหญ่มีกรอบโทรศัพท์ */}
        <div className="relative mx-auto flex h-dvh w-full flex-col overflow-hidden bg-background pt-[env(safe-area-inset-top)] lg:pt-0 lg:h-[min(844px,calc(100dvh-48px))] lg:w-[390px] lg:rounded-[48px] lg:shadow-[0_0_0_10px_var(--bezel),0_40px_80px_-30px_rgba(0,0,0,0.45)]">
          {/* แถบสถานะปลอมแสดงเฉพาะในกรอบโทรศัพท์บนคอม — บนมือถือจริงมีแถบสถานะของเครื่องอยู่แล้ว ถ้าแสดงจะซ้อนกันสองแถบ */}
          {screen !== "widget" && (
            <div className="hidden lg:block">
              <StatusBar time={toClock(TRIP.nowMinutes)} offline={sim.offline} />
            </div>
          )}

          {/* key={screen}: เปลี่ยนหน้าแล้ว React สร้างกล่องใหม่ → เริ่ม scroll จากบนสุดและเล่น animation */}
          <main key={screen} className="relative flex min-h-0 flex-1 animate-in flex-col duration-200 fade-in">
            {renderScreen()}
          </main>

          {tab && <BottomNav active={tab} onChange={onTab} />}

          {sheet === "share" && (
            <ShareEtaSheet
              route={viewRoute}
              leave={leaveBy(alert.classStart, viewRoute, buffer)}
              onClose={() => setSheet(null)}
              onShared={(msg) => setToast(msg)}
            />
          )}
          {showLocationAsk && (
            <LocationSheet
              locating={locating}
              onAllow={requestLocation}
              onChoose={() => {
                writeStored("uniride-loc-asked", "1");
                openSearch("from");
              }}
              onClose={() => writeStored("uniride-loc-asked", "1")}
            />
          )}

          {/* การแจ้งเตือนจำลอง (เลื่อนลงมาจากด้านบน) — มีเหตุขัดข้องจะเป็นแบบด่วน */}
          {showPush && (
            <button
              type="button"
              onClick={() => {
                setShowPush(false);
                go("widget");
              }}
              className="absolute inset-x-2.5 top-[calc(env(safe-area-inset-top)+0.5rem)] z-40 flex animate-in gap-3 rounded-2xl bg-popover p-3.5 text-left shadow-[0_16px_40px_-12px_rgba(0,0,0,0.4)] ring-1 ring-border duration-300 slide-in-from-top-6 fade-in"
            >
              <LogoMark className="size-9 shrink-0" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="flex justify-between text-xs text-muted-foreground">
                  <span>UniRide</span>
                  <span>{tr({ th: "ตอนนี้", en: "now" })}</span>
                </span>
                <span className={sim.disruption ? "text-sm font-semibold text-urgent" : "text-sm font-semibold"}>
                  {sim.disruption
                    ? tr({ th: `ด่วน: ออกเร็วขึ้น ${DISRUPTION.extraMinutes} นาที`, en: `Urgent: leave ${DISRUPTION.extraMinutes} min earlier` })
                    : tr({ th: `อีก ${alert.remindBefore} นาทีควรออกจากหอ`, en: `Leave in ${alert.remindBefore} min` })}
                </span>
                <span className="tabular text-[13px] leading-snug text-muted-foreground">
                  {tr({
                    th: `ออกภายใน ${toClock(leave)} · ${selectedRoute.title.th} ${selectedRoute.minMinutes}–${selectedRoute.maxMinutes} นาที`,
                    en: `Leave by ${toClock(leave)} · ${selectedRoute.title.en} ${selectedRoute.minMinutes}–${selectedRoute.maxMinutes} min`,
                  })}
                </span>
              </span>
            </button>
          )}

          <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-24 z-40 flex justify-center px-4">
            {toast && (
              <span className="animate-in rounded-full bg-foreground px-4 py-2.5 text-center text-sm text-background shadow-lg duration-200 fade-in slide-in-from-bottom-2">
                {tr(toast)}
              </span>
            )}
          </div>
        </div>

        <FlowNav current={screen} onGo={go} />
      </div>
      </TripProvider>
    </LangProvider>
  );
}
