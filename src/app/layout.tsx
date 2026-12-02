import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// ฟอนต์ LINE Seed Sans TH (© LY Corporation, SIL Open Font License 1.1 — ไฟล์สัญญาอยู่ใน fonts/line-seed-sans-th/OFL.txt)
// ไม่มีใน Google Fonts จึงเก็บไฟล์ไว้ในโปรเจกต์แล้วโหลดด้วย next/font/local
// ฟอนต์นี้มีแค่ 400 / 700 / 800 (ไม่มี 500, 600) → เบราว์เซอร์จะใช้ 400 แทน 500 และ 700 แทน 600 ให้อัตโนมัติ
const lineSeed = localFont({
  variable: "--font-line-seed",
  display: "swap",
  src: [
    { path: "./fonts/line-seed-sans-th/LINESeedSansTH_W_Rg.woff2", weight: "400", style: "normal" },
    { path: "./fonts/line-seed-sans-th/LINESeedSansTH_W_Bd.woff2", weight: "700", style: "normal" },
    { path: "./fonts/line-seed-sans-th/LINESeedSansTH_W_XBd.woff2", weight: "800", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: "UniRide",
  description: "ต้นแบบแอปวางแผนเวลาเดินทางไปมหาวิทยาลัย — ไปมหาลัย…ไม่ต้องเดาเวลา",
};

export const viewport: Viewport = {
  // cover: ให้แอปใช้พื้นที่เต็มจอรวมรอยบาก แล้วเราเว้นระยะเองด้วย env(safe-area-inset-*)
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0d12" },
  ],
};

// สคริปต์สั้น ๆ ที่รันก่อนหน้าเว็บวาดครั้งแรก: อ่านธีมที่ผู้ใช้เลือกไว้แล้วใส่ class "dark" ทันที
// ถ้ารอให้ React โหลดเสร็จค่อยใส่ คนที่ใช้โหมดมืดจะเห็นหน้าขาวแวบหนึ่ง (เรียกว่า flash)
const themeScript = `(function(){try{var t=localStorage.getItem("uniride-theme")||"light";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: class "dark" ถูกใส่โดยสคริปต์ก่อน React → บอก React ว่าไม่ต้องเตือนว่าไม่ตรงกัน
    <html lang="th" className={`${lineSeed.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
