import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";

import { Schibsted_Grotesk, Martian_Mono, Geist } from "next/font/google";

import "./globals.css";
import { cn } from "@/lib/utils";
import LightRays from "../components/LightRays";
import Navbar from "@/components/Navbar";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const schibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted-grotesk",
  subsets: ["latin"],
});

const martianMono = Martian_Mono({
  variable: "--font-martian-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DevEvent",
  description: "The Hub for Every Dev Event You Mustn't Miss",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(
        "min-h-screen",
        "antialiased",
        schibstedGrotesk.variable,
        martianMono.variable,
        geist.variable,
        "font-sans",
      )}
    >
      <body className="relative min-h-screen w-full overflow-x-hidden bg-[#030708] text-white">
        <Suspense
          fallback={
            <header
              aria-hidden="true"
              className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#030708]/80 backdrop-blur-xl"
            >
              <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
                <div className="h-10 w-32 animate-pulse rounded-xl bg-white/[0.05]" />
                <div className="hidden h-9 w-64 animate-pulse rounded-lg bg-white/[0.05] md:block" />
                <div className="hidden h-10 w-32 animate-pulse rounded-lg bg-primary/20 md:block" />
                <div className="h-10 w-10 animate-pulse rounded-lg bg-white/[0.05] md:hidden" />
              </nav>
            </header>
          }
        >
          <Navbar />
        </Suspense>
        {/* Background Effects */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <LightRays
            raysOrigin="top-center-offset"
            raysColor="#5dfeca"
            raysSpeed={0.5}
            lightSpread={0.9}
            rayLength={1.4}
            followMouse={true}
            mouseInfluence={0.02}
            fadeDistance={1}
            saturation={1}
            noiseAmount={0}
            distortion={0.01}
            pulsating={false}
          />
        </div>

        {/* Page Content */}
        <main className="relative z-10 flex min-h-screen w-full flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
