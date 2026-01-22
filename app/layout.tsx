import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import FooterPlayer from "../components/FooterPlayer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Non Stop Grind",
  description: "Daily Hip Hop & Culture",
};

// TypeScript Fix: We must explicitly tell Next.js that 'children' is a React Node
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-nsg-black text-white min-h-screen flex flex-col pb-24`}>
        <Navbar />
        <main className="flex-grow container mx-auto p-6">
          {children}
        </main>
        <FooterPlayer />
      </body>
    </html>
  );
}