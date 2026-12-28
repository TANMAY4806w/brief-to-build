import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { MotionProvider } from "@/components/ui/MotionPrimitives";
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
  metadataBase: new URL("https://brief-to-build-liart.vercel.app"),
  title: "BriefToBuild — Zero-Assumption Client Discovery & SOW Engine",
  description:
    "Turn messy client messages or voice calls into quote-locked scope, cloud architecture, sprint roadmaps, and client-ready Statements of Work.",
  openGraph: {
    title: "BriefToBuild — Zero-Assumption Client Discovery & SOW Engine",
    description:
      "Turn messy client messages or voice calls into quote-locked scope, cloud architecture, sprint roadmaps, and client-ready Statements of Work.",
    url: "https://brief-to-build-liart.vercel.app",
    siteName: "BriefToBuild",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "BriefToBuild — Zero-Assumption Client Discovery & SOW Engine",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BriefToBuild — Zero-Assumption Client Discovery & SOW Engine",
    description:
      "Turn messy client messages or voice calls into quote-locked scope, cloud architecture, sprint roadmaps, and client-ready Statements of Work.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col antialiased`}
      >
        <MotionProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
