import { Prototype } from "@/components/uniride/prototype";

// หน้าเว็บนี้เป็น Server Component ธรรมดา แค่วาง <Prototype /> ซึ่งเป็น Client Component
// (ต้องเป็น client เพราะมี state, การกดปุ่ม และอ่าน URL hash ซึ่งทำได้ในเบราว์เซอร์เท่านั้น)
export default function Page() {
  return <Prototype />;
}
