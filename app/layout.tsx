import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import LiveWrapper from "../components/LiveWrapper"; 
import { siteConfig } from "@/lib/site-config"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
  // --- ADD THIS BLOCK FOR BIG IMAGES ---
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    url: 'https://nsgthelabel.com',
    siteName: siteConfig.name,
    images: [
      {
        url: 'https://nsgthelabel.com/logo.png', // Or a dedicated 'og-image.jpg' (1200x630px recommended)
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image', // <--- THIS MAKES IT BIG
    title: siteConfig.name,
    description: siteConfig.description,
    images: ['https://nsgthelabel.com/logo.png'], // Ensure this image is high res (1200x630px)
  },
  // -------------------------------------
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
        <main className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10">
          {children}
        </main>
        <LiveWrapper />
      </body>
    </html>
  );
}