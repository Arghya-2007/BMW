import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const barlowCondensed = localFont({
  src: [
    {
      path: "./fonts/barlow-condensed-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/barlow-condensed-600.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/barlow-condensed-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const manrope = localFont({
  src: "./fonts/manrope-400-700.woff2",
  weight: "400 700",
  variable: "--font-manrope",
  display: "swap",
});

const plexMono = localFont({
  src: [
    {
      path: "./fonts/ibm-plex-mono-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/ibm-plex-mono-500.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

const isVercelPreview = process.env.VERCEL_ENV === "preview";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  alternates: {
    canonical: "/",
  },
  title: "BMW M — The Art of Performance | M4 Competition",
  description:
    "An editorial automotive concept experience exploring the precision, aerodynamics, and twin-turbo engineering of the BMW M4 Competition (G82 LCI).",
  keywords: [
    "BMW M",
    "BMW M4 Competition",
    "The Art of Performance",
    "G82 M4",
    "Automotive Editorial",
    "M xDrive",
  ],
  openGraph: {
    title: "BMW M — The Art of Performance | M4 Competition",
    description:
      "Born from motorsport. Engineered for the road. Designed to move beyond limits.",
    type: "website",
    siteName: "BMW M — The Art of Performance",
    images: [
      {
        url: "/images/m4-hero-poster.webp",
        width: 1344,
        height: 756,
        alt: "Frozen Dark Grey BMW M4 Competition in Carbon Black studio light",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BMW M — The Art of Performance | M4 Competition",
    description:
      "Born from motorsport. Engineered for the road. Designed to move beyond limits.",
    images: ["/images/m4-hero-poster.webp"],
  },
  robots: {
    index: !isVercelPreview,
    follow: !isVercelPreview,
  },
};

export const viewport: Viewport = {
  themeColor: "#07090C",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${manrope.variable} ${plexMono.variable} h-full`}
    >
      <body className="min-h-full bg-carbon text-ice font-sans antialiased">
        <noscript>
          <style>{`#bmw-preloader { display: none !important; }`}</style>
        </noscript>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:border focus:border-hairline focus:bg-graphite focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ice"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
