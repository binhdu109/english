import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LingoPath — Lộ trình học tiếng Anh",
  description:
    "Học IELTS và TOEIC theo lộ trình cá nhân, luyện bốn kỹ năng và thực hành speaking cùng AI.",
  applicationName: "LingoPath",
  appleWebApp: {
    capable: true,
    title: "LingoPath",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
