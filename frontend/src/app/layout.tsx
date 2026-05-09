import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StockLens — Financial Analysis Platform",
  description: "Deep analysis for US and Chinese stocks",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
