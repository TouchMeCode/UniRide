# UniRide

ต้นแบบแอปวางแผนเวลาเดินทางไปมหาวิทยาลัย — *ไปมหาลัย…ไม่ต้องเดาเวลา*
โครงงานวิชา DSG121 Human-Centered Design, SPU The Global Design Academy

**ดูต้นแบบ:** https://uniride-seven.vercel.app

> ข้อมูลทั้งหมดในต้นแบบ (เวลาเดินทาง ค่าโดยสาร โอกาสทันเรียน รายชื่อ) เป็นข้อมูลตัวอย่าง ผู้ช่วย AI เป็น mockup ไม่ได้เชื่อมต่อโมเดลจริง

## สิ่งที่มีในต้นแบบ

25 หน้าจอ แบ่งตาม 4 เฟสของ Business Model Canvas

| เฟส | หน้าจอ |
| --- | --- |
| 1 · MVP | เข้าสู่ระบบ, แนะนำแอป, หน้าหลัก (เวลาที่ต้องออก + โอกาสทันเรียน), เส้นทาง + แผนที่ 3D, แจ้งเตือน + นาฬิกาปลุก, เส้นทางโปรด, โปรไฟล์ |
| 2 · ความแม่นยำ | ตารางเรียน, แจ้งเหตุขัดข้อง, รายงานจราจร, แผนสำรองเมื่อออกช้า, Widget หน้าจอล็อก, ผู้ช่วย AI |
| 3 · ชุมชน | หาเพื่อนร่วมทาง, รถรับส่ง, แต้มสีเขียว, โหมดปลอดภัย, ที่จอดรถ, สรุปรายสัปดาห์ |
| 4 · สากล | ขออนุญาต PDPA, โหมดนักศึกษาแลกเปลี่ยน, ภาษาไทย/อังกฤษ, โหมดมืด, ออฟไลน์ |

เปิดบนคอมพิวเตอร์จะมีแผงโน้ตสำหรับพรีเซนต์ (กดลูกศร ← → เพื่อเปลี่ยนหน้า และสลับสถานการณ์จำลองได้) เปิดบนมือถือจะเป็นแอปเต็มจอ

## รันในเครื่อง

ต้องมี Node.js 22 ขึ้นไป

```bash
npm install
npm run dev -- -p 3100   # เปิด http://localhost:3100
npm test                 # unit test สูตรคำนวณเวลา (node:test)
npm run build            # build สำหรับ production
npm run peeps            # สร้างภาพคนลายเส้นใน public/peeps ใหม่
```

## โครงสร้าง

- `src/lib/trip.ts` — ข้อมูลเส้นทางและสูตรคำนวณเวลา (ไม่มี React ทดสอบแยกได้)
- `src/lib/sample-data.ts` — ข้อมูลตัวอย่างของฟีเจอร์เฟส 2–4
- `src/lib/assistant.ts` — คำตอบของผู้ช่วย AI (mockup)
- `src/components/uniride/` — หน้าจอและชิ้นส่วนของแอป
- `src/components/uniride/presenter.tsx` — แผงสำหรับพรีเซนต์ (ไม่ใช่ส่วนหนึ่งของแอปจริง)

## เครดิต

- ภาพคนลายเส้น: [Open Peeps](https://www.openpeeps.com/) โดย Pablo Stanley (CC0) ผ่าน DiceBear
- UI components: [shadcn/ui](https://ui.shadcn.com/) · ไอคอน: [Lucide](https://lucide.dev/)
- ฟอนต์: [LINE Seed Sans TH](https://seed.line.me/) © LY Corporation (SIL Open Font License 1.1)
