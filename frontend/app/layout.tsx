import "@fontsource-variable/noto-sans-thai";
import "./globals.css";
import "./dictionary.css";
import "./live.css";

export const metadata = {
  title: "มือสื่อสาร | แปลภาษามือเป็นข้อความ",
  description: "ต้นแบบหน้ากล้องและข้อความสำหรับสื่อสารด้วยภาษามือ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
