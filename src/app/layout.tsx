import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import Script from "next/script";
import { ThemeProvider } from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Ganesh Raut | Full Stack AI Developer",
    template: "%s | Ganesh Raut Portfolio",
  },
  description: "Passionate Full Stack AI Developer building intelligent web applications, machine learning solutions, and modern user interfaces. Available for freelance & full-time roles.",
  keywords: ["Full Stack Developer", "AI Developer", "React", "Next.js", "TypeScript", "Python", "Machine Learning", "Portfolio", "Web Development", "Freelance Developer", "MERN Stack", "ChatGPT", "LLM"],
  authors: [{ name: "Ganesh Raut", url: "https://ganeshraut.vercel.app/" }],
  creator: "Ganesh Raut",
  publisher: "Ganesh Raut",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.png",
  },
  openGraph: {
    title: "Ganesh Raut | Full Stack AI Developer",
    description: "Building the Future with AI & Code. Expert in React, Next.js, Python, Machine Learning, and Full Stack Development.",
    type: "website",
    locale: "en_US",
    siteName: "Ganesh Raut Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ganesh | Full Stack AI Developer",
    description: "Building the Future with AI & Code. Expert in React, Next.js, Python, Machine Learning, and Full Stack Development.",
    creator: "@ganeshraut",
  },
  verification: {
    google: "ZZkHIoMAvYybUxRYScK-XlCh4v2G7rZrH3eDMbOsHZo",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Lottie Web Component */}
        <Script type="module" src="https://unpkg.com/@lottiefiles/dotlottie-wc@0.7.1/dist/dotlottie-wc.js" strategy="afterInteractive" />
        {/* JSON-LD Structured Data for SEO */}
        <Script
          id="json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "name": "Ganesh Raut",
              "jobTitle": "Full Stack AI Developer",
              "url": "https://ganeshraut.vercel.app/",
              "sameAs": [
                "https://github.com/ganesh",
                "https://linkedin.com/in/ganesh",
                "https://twitter.com/ganeshdev"
              ],
              "knowsAbout": ["React", "Next.js", "TypeScript", "Python", "Machine Learning", "AI", "Full Stack Development"],
              "description": "Passionate Full Stack AI Developer building intelligent web applications, machine learning solutions, and modern user interfaces."
            })
          }}
          strategy="afterInteractive"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
