import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import "./globals.css";

// ฟอนต์ไทยที่มีตัวละตินในตระกูลเดียวกัน → ไทย/อังกฤษ/ตัวเลข หน้าตาเข้ากัน
const plexThai = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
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
    <html lang="th" className={`${plexThai.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
