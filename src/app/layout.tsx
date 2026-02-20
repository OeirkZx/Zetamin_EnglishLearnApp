import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Zetamin — Master English Daily",
  description:
    "AI-powered English learning app with spaced repetition, grammar journaling, and gamification. Level up your vocabulary every day.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} antialiased min-h-screen`}>
        <div className="ambient-mesh" />
        <Navbar />
        <main className="relative z-10 pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
          {children}
        </main>
      </body>
    </html>
  );
}
