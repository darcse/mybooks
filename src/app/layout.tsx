import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import { Navigation } from "@/components/layout/Navigation";
import { ThemeAwareToaster } from "@/components/layout/ThemeAwareToaster";
import "./globals.css";

export const metadata: Metadata = {
  title: "mybooks",
  description: "Personal library for books, comics, and photobooks",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "mybooks",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#fcfcf9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[60] focus:rounded-md focus:border focus:border-hairline focus:bg-surface-elevated focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
        >
          본문 바로가기
        </a>
        <Navigation />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <ThemeAwareToaster />
      </body>
    </html>
  );
}
