import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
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
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://ganesharaut.in"),
  title: {
    default: "Ganesh Raut | Full Stack AI Developer",
    template: "%s | Ganesh Raut Portfolio",
  },
  description: "Passionate Full Stack AI Developer building intelligent web applications, machine learning solutions, and modern user interfaces. Available for freelance & full-time roles.",
  keywords: ["Full Stack Developer", "AI Developer", "React", "Next.js", "TypeScript", "Python", "Machine Learning", "Portfolio", "Web Development", "Freelance Developer", "MERN Stack", "ChatGPT", "LLM"],
  authors: [{ name: "Ganesh Raut", url: "https://ganesharaut.in/" }],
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
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon.png", sizes: "512x512", type: "image/png" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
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
    title: "Ganesh Raut | Full Stack AI Developer",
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
        {/* JSON-LD Structured Data for SEO — server-rendered (not deferred) so Google crawls instantly */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Person",
                "name": "Ganesh Raut",
                "jobTitle": "Full Stack AI Developer",
                "url": "https://ganesharaut.in/",
                "image": "https://ganesharaut.in/ganesharautlogo.png",
                "sameAs": [
                  "https://github.com/ganeshraut",
                  "https://linkedin.com/in/ganeshraut",
                  "https://x.com/ganeshraut",
                  "https://ganesharaut.in"
                ],
                "knowsAbout": [
                  "React", "Next.js", "TypeScript", "Python",
                  "Machine Learning", "Artificial Intelligence",
                  "Full Stack Development", "Node.js", "PostgreSQL"
                ],
                "description": "Passionate Full Stack AI Developer building intelligent web applications, machine learning solutions, and modern user interfaces.",
                "nationality": "Indian",
                "workLocation": { "@type": "Place", "name": "India" }
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": "Ganesh Raut Portfolio",
                "url": "https://ganesharaut.in/",
                "description": "Portfolio of Ganesh Raut — Full Stack AI Developer specializing in React, Next.js, Python, and Machine Learning.",
                "inLanguage": "en-US",
                "author": {
                  "@type": "Person",
                  "name": "Ganesh Raut"
                },
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": {
                    "@type": "EntryPoint",
                    "urlTemplate": "https://ganesharaut.in/blog?q={search_term_string}"
                  },
                  "query-input": "required name=search_term_string"
                }
              }
            ])
          }}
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
