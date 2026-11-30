import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://cvmaker.pro.et"),
  title: {
    default: "CV Studio — Build Professional Resumes",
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
    apple: "/cvmaker_white_line_logo.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://cvmaker.pro.et",
    siteName: "CV Studio",
    title: "CV Studio — Build Professional Resumes",
    description:
      "Create polished, ATS-optimised CVs in minutes. Choose from beautiful templates, fill in your details, and export a print-perfect PDF.",
    images: [
      {
        url: "/cvmaker_white_line_logo.svg",
        width: 512,
        height: 512,
        alt: "CV Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CV Studio — Build Professional Resumes",
    description:
      "Create polished, ATS-optimised CVs in minutes. Choose from beautiful templates, fill in your details, and export a print-perfect PDF.",
    images: ["/cvmaker_white_line_logo.svg"],
  },
  alternates: {
    canonical: "https://cvmaker.pro.et",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
