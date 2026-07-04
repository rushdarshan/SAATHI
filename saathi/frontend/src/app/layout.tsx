import type { Metadata } from "next";
import { Playfair_Display, DM_Sans, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SAATHI — Agentic Banking Copilot",
  description: "Vernacular AI banking copilot for SBI YONO. 12 Indian languages. 6 specialized agents. RBI FREE-AI compliant.",
  openGraph: {
    title: "SAATHI — Agentic Banking Copilot",
    description: "Vernacular AI banking copilot for SBI YONO. 12 Indian languages. 6 specialized agents. RBI FREE-AI compliant.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
