import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { QueryProvider } from "@/components/providers/query-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GoldTrade - Premium Gold Trading Platform",
    template: "%s | GoldTrade",
  },
  description:
    "Your trusted marketplace for premium gold products. Verified sellers, secure transactions, and authentic gold jewelry.",
  keywords: [
    "gold",
    "trading",
    "jewelry",
    "precious metals",
    "gold coins",
    "gold bars",
    "investment",
  ],
  authors: [{ name: "GoldTrade" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "GoldTrade",
    title: "GoldTrade - Premium Gold Trading Platform",
    description:
      "Your trusted marketplace for premium gold products. Verified sellers, secure transactions, and authentic gold jewelry.",
  },
  twitter: {
    card: "summary_large_image",
    title: "GoldTrade - Premium Gold Trading Platform",
    description:
      "Your trusted marketplace for premium gold products.",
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
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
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
