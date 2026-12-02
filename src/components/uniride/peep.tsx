import Image from "next/image";
import { cn } from "@/lib/utils";

// ภาพคนลายเส้น Open Peeps (CC0) ที่สร้างไว้ล่วงหน้าใน public/peeps ด้วย npm run peeps
// unoptimized: ไฟล์เป็น SVG เล็กอยู่แล้ว ไม่ต้องให้ Next แปลงรูป (และ Next ไม่แปลง SVG โดยค่าเริ่มต้น)
// eager: ใช้กับภาพที่อยู่ในจอแรก (เช่นหน้าแนะนำ) ให้โหลดทันที ไม่รอแบบ lazy → จอแรกขึ้นเร็วขึ้น (LCP)
export function Peep({ name, size, className, alt = "", eager = false }: { name: string; size: number; className?: string; alt?: string; eager?: boolean }) {
  return (
    <Image
      src={`/peeps/${name}.svg`}
      width={size}
      height={size}
      alt={alt}
      unoptimized
      loading={eager ? "eager" : "lazy"}
      className={cn("shrink-0 rounded-full bg-peep object-cover", className)}
    />
  );
}
