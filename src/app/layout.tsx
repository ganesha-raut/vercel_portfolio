import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ganesh | Full Stack AI Developer",
  description: "Passionate Full Stack AI Developer building intelligent web applications, machine learning solutions, and modern user interfaces. Available for freelance & full-time roles.",
  keywords: ["Full Stack Developer", "AI Developer", "React", "Next.js", "TypeScript", "Python", "Machine Learning", "Portfolio"],
  authors: [{ name: "Ganesh" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Ganesh | Full Stack AI Developer",
    description: "Building the Future with AI & Code",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ganesh | Full Stack AI Developer",
    description: "Building the Future with AI & Code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
