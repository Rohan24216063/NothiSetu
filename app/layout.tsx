import type { Metadata } from "next";
import { Hind_Siliguri, Manrope } from "next/font/google";
import "./globals.css";
import "./demo.css";
const bangla = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bangla",
  display: "swap",
});
const english = Manrope({
  subsets: ["latin"],
  variable: "--font-english",
  display: "swap",
});
export const metadata: Metadata = {
  title: "নথিসেতু — আপনার নথি, আপনার নিশ্চিন্তি",
  description:
    "AI ও পারিবারিক সম্পর্কের সমন্বয়ে নাগরিক নথির সম্ভাব্য অমিল শনাক্ত ও সংশোধনের সহায়ক প্রোটোটাইপ।",
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body className={`${bangla.variable} ${english.variable}`}>
        {children}
      </body>
    </html>
  );
}
