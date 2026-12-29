import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MotionProvider } from "@/components/ui/MotionProvider";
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
    default: "FreelancePilot AI — Freelancing Management SaaS",
    template: "%s | FreelancePilot AI",
  },
  description:
    "Futuristic AI-powered freelancing management dashboard for proposals, job applications, clients, and earnings.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#050918] font-sans text-slate-100">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
