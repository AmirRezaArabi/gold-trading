import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "@fontsource/vazirmatn"; // Vazirmatn font
import { QueryProvider } from "@/components/providers/query-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GoldTrade - پلتفرم تجارت طلا",
    template: "%s | GoldTrade",
  },
  description:
    "بازار معتبر محصولات طلای باکیفیت. فروشندگان تایید شده، تراکنش‌های امن و جواهرات طلای اصیل.",
  keywords: [
    "طلا",
    "تetrading",
    "جواهرات",
    "فلزات گران‌ بها",
    "سکه طلا",
    "شمش طلا",
    "سرمایه‌گذاری",
  ],
  authors: [{ name: "GoldTrade" }],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "GoldTrade",
    title: "GoldTrade - پلتفرم تجارت طلا",
    description:
      "بازار معتبر محصولات طلای باکیفیت. فروشندگان تایید شده، تراکنش‌های امن و جواهرات طلای اصیل.",
  },
  twitter: {
    card: "summary_large_image",
    title: "GoldTrade - پلتفرم تجارت طلا",
    description:
      "بازار معتبر محصولات طلای باکیفیت.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-vazirmatn" dir="rtl">
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
