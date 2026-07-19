import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SHIVIX — Live GPS Tracking Intelligence",
  description:
    "SHIVIX delivers real-time GPS tracking intelligence for fleets, assets, and people. Precision location technology that moves with you — every second, every mile.",
  keywords: [
    "GPS tracking",
    "live tracking",
    "fleet management",
    "asset tracking",
    "real-time location",
    "SHIVIX",
    "vehicle tracking",
    "GPS intelligence",
  ],
  authors: [{ name: "SHIVIX" }],
  openGraph: {
    title: "SHIVIX — Live GPS Tracking Intelligence",
    description:
      "Track everything. In real time. SHIVIX delivers precision GPS intelligence that moves with you.",
    type: "website",
    locale: "en_US",
    siteName: "SHIVIX",
  },
  twitter: {
    card: "summary_large_image",
    title: "SHIVIX — Live GPS Tracking Intelligence",
    description:
      "Track everything. In real time. Precision GPS intelligence.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
