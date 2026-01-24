import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import LiveWrapper from "../components/LiveWrapper"; 
import { siteConfig } from "@/lib/site-config"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description, // Pulls "The #1 Hip Hop Platform"
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-black text-white min-h-screen flex flex-col pb-24`}>
        <Navbar />
        
        {/* MOBILE WRAPPER FIX: 
            1. w-full: Ensures full width
            2. max-w-7xl: Stops it from stretching too wide on huge monitors
            3. mx-auto: Centers the container
            4. px-4 md:px-8: Tight padding on mobile, spacious on desktop
        */}
        <main className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10">
          {children}
        </main>
        
        <LiveWrapper />
      </body>
    </html>
  );
}