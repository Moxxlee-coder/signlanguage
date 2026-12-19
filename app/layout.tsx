import "@fontsource-variable/noto-sans-thai";
import "./globals.css";

export const metadata = {
  title: "Signly | ฝึกสะกดภาษามืออเมริกัน",
  description: "ฝึกสะกด ASL ด้วยกล้อง ค้นคำศัพท์ไทยและอังกฤษ และดูตัวอย่างท่ามือ",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
