import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Font ko build time par bundle kiya jaata hai (CDN link ki jagah).
// Desktop app offline ho tab bhi typography same rehti hai.
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "easyLyf OS — Personal AI Operating System",
  description:
    "Your personal AI assistant that manages tasks, remembers conversations, and organizes your entire life.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
