import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DesignPick — 웹 디자인 요소 추출",
  description:
    "웹페이지 스크린샷에서 디자인 요소를 AI로 자동 추출하고, Canva에서 편집하세요.",
  keywords: ["디자인", "웹디자인", "색상추출", "Canva", "AI", "디자인 분석"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700;900&family=Outfit:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-noto">{children}</body>
    </html>
  );
}
