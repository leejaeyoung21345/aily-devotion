import "./globals.css";

export const metadata = {
  title: "오늘의 묵상",
  description: "매일 새벽, 말씀과 묵상을 받아보세요",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "오늘의 묵상", statusBarStyle: "default" },
};

export const viewport = {
  themeColor: "#FCFAF6",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;700;800&family=Gothic+A1:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
