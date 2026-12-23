import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getPortfolioData } from "@/lib/portfolio-fetcher";
import LayoutWrapper from "@/components/portfolio/LayoutWrapper";
import WebsiteAnalytics from "@/components/portfolio/WebsiteAnalytics";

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
  keywords: ["Ganesh Raut", "Ganesha Raut", "Full Stack Developer", "AI Developer", "React", "Next.js", "TypeScript", "Python", "Machine Learning", "Portfolio", "Web Development", "Freelance Developer", "MERN Stack", "ChatGPT", "LLM"],
  authors: [{ name: "Ganesh Raut", url: "https://ganesharaut.in/" }],
  creator: "Ganesh Raut",
  publisher: "Ganesh Raut",
  alternates: {
    canonical: "https://ganesharaut.in/",
  },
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
    url: "https://ganesharaut.in/",
    locale: "en_US",
    siteName: "Ganesh Raut Portfolio",
    images: [
      {
        url: "https://ganesharaut.in/ganesharautlogo.png",
        width: 1200,
        height: 630,
        alt: "Ganesh Raut | Full Stack AI Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ganesh Raut | Full Stack AI Developer",
    description: "Building the Future with AI & Code. Expert in React, Next.js, Python, Machine Learning, and Full Stack Development.",
    creator: "@ganesh_dev",
    images: ["https://ganesharaut.in/ganesharautlogo.png"],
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
        <meta name="google-adsense-account" content="ca-pub-2083887593712915" />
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
        {/* JSON-LD Structured Data for SEO, Sitelinks & Social Media Profiles — server-rendered */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Person",
                "name": "Ganesh Raut",
                "alternateName": ["Ganesha Raut", "Ganesh Raut AI Developer"],
                "jobTitle": "Full Stack AI Developer",
                "url": "https://ganesharaut.in/",
                "image": "https://ganesharaut.in/ganesharautlogo.png",
                "sameAs": [
                  "https://github.com/ganesha-raut",
                  "https://www.linkedin.com/in/rautganesh/",
                  "https://wa.me/919370691334",
                  "https://twitter.com/ganesh_dev",
                  "https://ganesharaut.in/"
                ],
                "knowsAbout": [
                  "React", "Next.js", "TypeScript", "Python",
                  "Machine Learning", "Artificial Intelligence",
                  "Full Stack Development", "Node.js", "PostgreSQL",
                  "LangChain", "Generative AI", "LLM Agentic AI"
                ],
                "description": "Passionate Full Stack AI Developer building intelligent web applications, machine learning solutions, and modern user interfaces.",
                "nationality": "Indian",
                "workLocation": { "@type": "Place", "name": "India" }
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": "Ganesh Raut Portfolio",
                "alternateName": "Ganesha Raut",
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
              },
              {
                "@context": "https://schema.org",
                "@type": "ItemList",
                "name": "Site Navigation Sitelinks",
                "itemListElement": [
                  {
                    "@type": "SiteNavigationElement",
                    "position": 1,
                    "name": "About",
                    "description": "Learn about Ganesh Raut — Full Stack AI Developer background, skills and experience",
                    "url": "https://ganesharaut.in/about"
                  },
                  {
                    "@type": "SiteNavigationElement",
                    "position": 2,
                    "name": "Services",
                    "description": "Full stack web development, AI chatbots, Agentic AI, and SaaS services",
                    "url": "https://ganesharaut.in/services"
                  },
                  {
                    "@type": "SiteNavigationElement",
                    "position": 3,
                    "name": "Projects",
                    "description": "Featured projects built by Ganesh Raut",
                    "url": "https://ganesharaut.in/projects"
                  },
                  {
                    "@type": "SiteNavigationElement",
                    "position": 4,
                    "name": "Skills",
                    "description": "Technical skills & AI technologies",
                    "url": "https://ganesharaut.in/skills"
                  },
                  {
                    "@type": "SiteNavigationElement",
                    "position": 5,
                    "name": "Blog",
                    "description": "Technical articles, guides and insights by Ganesh Raut",
                    "url": "https://ganesharaut.in/blog"
                  },
                  {
                    "@type": "SiteNavigationElement",
                    "position": 6,
                    "name": "Contact",
                    "description": "Contact Ganesh Raut for freelance projects or employment",
                    "url": "https://ganesharaut.in/contact"
                  },
                  {
                    "@type": "SiteNavigationElement",
                    "position": 7,
                    "name": "Resume",
                    "description": "View & download Ganesh Raut's professional resume",
                    "url": "https://ganesharaut.in/resume"
                  },
                  {
                    "@type": "SiteNavigationElement",
                    "position": 8,
                    "name": "Certificates",
                    "description": "Professional certifications earned by Ganesh Raut",
                    "url": "https://ganesharaut.in/certificates"
                  }
                ]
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
        <WebsiteAnalytics />
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2083887593712915"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
