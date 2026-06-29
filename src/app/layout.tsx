import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import Script from "next/script";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getPortfolioData } from "@/lib/portfolio-fetcher";
import LayoutWrapper from "@/components/portfolio/LayoutWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://ganeshraut.vercel.app"),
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
    icon: [
      { url: "/favicon.png", type: "image/png" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialData = await getPortfolioData();

  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        {/* Blocking theme color initializer */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var color = localStorage.getItem('portfolio-theme-color') || 'violet';
                  if (color !== 'violet') {
                    document.documentElement.classList.add('theme-' + color);
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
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
          <LayoutWrapper initialData={initialData}>
            {children}
          </LayoutWrapper>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
