import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Y's Artrace",
  description: "작품과 성장의 흔적을 기록하는 비공개 미술 포트폴리오",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
