import type { Metadata, Viewport } from "next";
import { Inter, Newsreader, Outfit } from "next/font/google";
import PwaRegister from "@/components/PwaRegister";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://cvmaker.pro.et"),
  title: {
    default: "CV Studio – Build Professional Resumes",
    template: "%s | CV Studio",
  },
  description:
    "Create polished, ATS-optimised CVs in minutes. Choose from beautiful templates, fill in your details, and export a print-perfect PDF.",
  keywords: [
    "CV builder",
    "resume builder",
    "ATS resume",
    "professional CV",
    "PDF resume",
    "cover letter",
  ],
  authors: [{ name: "CV Studio" }],
  creator: "CV Studio",
  publisher: "CV Studio",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/cvmaker_white_line_logo.svg",
    shortcut: "/cvmaker_white_line_logo.svg",
    apple: "/apple-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "CV Studio",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://cvmaker.pro.et",
    siteName: "CV Studio",
    title: "CV Studio – Build Professional Resumes",
    description:
      "Create polished, ATS-optimised CVs in minutes. Choose from beautiful templates, fill in your details, and export a print-perfect PDF.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CV Studio – Build Professional Resumes",
    description:
      "Create polished, ATS-optimised CVs in minutes. Choose from beautiful templates, fill in your details, and export a print-perfect PDF.",
  },
  alternates: {
    canonical: "https://cvmaker.pro.et",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable} ${outfit.variable}`}>
      <body>
        <PwaRegister />
        <PwaInstallPrompt />
        {children}
      </body>
    </html>
  );
}
