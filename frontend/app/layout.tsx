
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import AuthButtons from "./components/AuthButtons";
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
  title: "Local Handicraft Showcase Store",
  description: "Discover beautiful handmade Rwandan handicrafts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="w-full border-b bg-white px-6 py-4">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="text-xl font-bold text-gray-800"
            >
              Local Handicraft Store
            </Link>

            <AuthButtons />
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
