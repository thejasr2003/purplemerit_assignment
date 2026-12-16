import type { Metadata } from "next";
import { Geist, Inter, Figtree, DM_Sans, Urbanist } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter-face" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree-face" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dmsans-face" });
const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist-face" });

export const metadata: Metadata = {
  title: "Creators.app",
  description: "Creator sign-in, onboarding and bookings — built from the Figma design.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${inter.variable} ${figtree.variable} ${dmSans.variable} ${urbanist.variable}`}>
      <body className="font-sans">
        {children}
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
