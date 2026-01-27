import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import LiveWrapper from "../components/LiveWrapper"; 
import { siteConfig } from "@/lib/site-config"; 

const inter = Inter({ subsets: ["latin"] });

// --- SEO CONFIGURATION ---
export const metadata: Metadata = {
  // 1. Base URL: Fixes "missing protocol" errors for OG Images
  metadataBase: new URL('https://nsgthelabel.com'), 

  // 2. Smart Title Template: Auto-adds "| Non Stop Grind" to every page
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`, 
  },
  
  // 3. Global Description
  description: siteConfig.description,

  // 4. Keywords for Search Engines
  keywords: ["Hip Hop", "Kansas City Rap", "Music Blog", "Streetwear", "Non Stop Grind", "KGMAC"],

  // 5. Authors & Creator info
  authors: [{ name: "KGMAC", url: "https://nsgthelabel.com" }],
  creator: "Non Stop Grind LLC",

  // 6. Social Sharing (Open Graph)
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nsgthelabel.com",
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },

  // 7. Twitter Card
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: ["/logo.png"], 
    creator: "@nonstopgrind", 
  },

  // 8. Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  
  // 9. Icons
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // --- DEFINE JSON-LD HERE (Before the return) ---
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": siteConfig.name,
    "url": "https://nsgthelabel.com",
    "logo": "https://nsgthelabel.com/logo.png",
    "sameAs": [
      "https://www.instagram.com/nonstopgrind",
      "https://twitter.com/nonstopgrind",
      "https://www.youtube.com/@nonstopgrind"
    ],
    "description": siteConfig.description
  };

  return (
    <html lang="en">
      <body className={`${inter.className} bg-black text-white min-h-screen flex flex-col pb-24`}>
        {/* Inject JSON-LD Script for Google */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        
        <Navbar />
        <main className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10">
          {children}
        </main>
        <LiveWrapper />
      </body>
    </html>
  );
}