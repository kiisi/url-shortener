import type { Metadata } from "next";
import "./globals.css";
import { plusJakartaSans } from "./fonts";
import { cn } from "../utils";
import { Toaster } from 'sonner'


export const metadata: Metadata = {
  title: "Miniurl",
  description: "MiniUrl - Shorten URLs in seconds. Share everywhere",
};

import QueryProvider from "./components/QueryProvider";
import { Geist } from "next/font/google";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(plusJakartaSans.className, "h-full antialiased", "font-sans", geist.variable)}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>{children}</QueryProvider>
        <Toaster
          position="bottom-left"
          richColors
        />
      </body>
    </html>
  );
}
