import { Geist, Geist_Mono } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "react-hot-toast";

import "./global.css";
import "./prosemirror.css";
import 'katex/dist/katex.min.css';

import type { Metadata } from "next";
import Providers from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Meteors",
  description:
    "Meteors is a note-taking tool that helps you work with notes and images using a block-tool based editor. It allows you to organize blocks of content, making it easy to create and edit pages. The editor is designed to be intuitive and easy to use, making it accessible to users of all skill levels.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <Providers>
              {children}
            </Providers>
            <Toaster position="top-right" containerClassName="font-mono bg-transparent" toastOptions={{ duration: 4000 }} />
          </ThemeProvider>
      </body>
    </html>
  );
}
