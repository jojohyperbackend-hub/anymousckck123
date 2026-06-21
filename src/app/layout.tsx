import type { Metadata } from "next";
import { Inter } from "next/font/google";
import FlyonuiScript from "@/components/FlyonuiScript";
import "@/app/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AnonBoard",
  description: "Satu board. Tanya apa aja. Tanpa nama.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={inter.variable}>
      <body>
        {children}
        <FlyonuiScript />
      </body>
    </html>
  );
}