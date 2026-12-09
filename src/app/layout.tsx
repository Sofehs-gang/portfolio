import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import Nav from "../components/Nav";
import { site } from "../content/site";
import "./globals.css";

const body = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-body" });
export const metadata: Metadata = { title: site.name, description: site.tagline };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa"  className={body.variable}>
      <body><Nav />{children}</body>
    </html>
  );
}
