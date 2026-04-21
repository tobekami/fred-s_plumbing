import type { Metadata } from "next";
import { Bebas_Neue, DM_Sans } from "next/font/google";
import NavBar from "@/components/layout/NavBar";
import Footer from "@/components/layout/Footer";
import Chatbot from "@/components/ui/Chatbot";
import VoiceCall from "@/components/ui/VoiceCall";
import "./globals.css";

const bebas = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  weight: ["300", "400", "500"],
  variable: "--font-dm",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fred's Plumbing",
  description: "Expert plumbing services keeping your home flowing",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bebas.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col" suppressHydrationWarning={true}>
        <NavBar />
        <main className="flex-1">{children}</main>
        <VoiceCall />
        <Chatbot />
        <Footer />
      </body>
    </html>
  );
}
